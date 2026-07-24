import React, { useState, useEffect, useCallback } from 'react';
import { Tag, MapPin, Clock, MessageCircle, Heart, Share2, Plus, Search, Filter, Star, CheckCircle2, LayoutGrid, Navigation, History, TrendingUp, Building2, UserRoundSearch, Store, ArrowUpDown, X, Bookmark, Save, Trash2, Mail, Facebook, Twitter, Link, Send } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Marketplace = ({ 
  onRequireAuth, 
  onOpenChat,
  listings,
  setListings,
  viewMode = 'user'
}: { 
  onRequireAuth?: (action: () => void) => void, 
  onOpenChat?: (recipient: string) => void,
  listings: any[],
  setListings: React.Dispatch<React.SetStateAction<any[]>>,
  viewMode?: 'admin' | 'user'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(['شقة للإيجار', 'أثاث مستعمل', 'وظائف محاسبة']);
  const [savedSearches, setSavedSearches] = useState<any[]>([]);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [selectedAd, setSelectedAd] = useState<any>(null);
  const [shareAd, setShareAd] = useState<any>(null);
  
  const popularCategories = [
    { name: 'سكن وإقامة', icon: <Building2 size={14} /> },
    { name: 'وظائف وعمل', icon: <UserRoundSearch size={14} /> },
    { name: 'أثاث ومستعمل', icon: <Store size={14} /> },
    { name: 'سيارات ومركبات', icon: <Tag size={14} /> }
  ];

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [selectedLocation, setSelectedLocation] = useState('الكل');
  const [selectedDistrict, setSelectedDistrict] = useState('الكل');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('newest');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAdData, setNewAdData] = useState({
    title: '',
    description: '',
    price: '',
    location: 'إسطنبول',
    district: '',
    category: 'سكن',
    image: ''
  });

  const fetchListings = useCallback(async () => {
    try {
      const response = await fetch('/api/listings');
      if (response.ok) {
        const data = await response.json();
        setListings(data);
      }
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    }
  }, [setListings]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const districtsMap: Record<string, string[]> = {
    'إسطنبول': ['الفاتح', 'باشاك شهير', 'يني بوسنا', 'كادي كوي', 'بيليك دوزو'],
    'مرسين': ['ميزيتلي', 'يني شهير', 'طوروسلار'],
    'أنقرة': ['تشانكايا', 'كيتشي أورين', 'يني محلة'],
    'بورصة': ['نيلوفر', 'عثمان غازي', 'يلدرم']
  };

  useEffect(() => {
    const saved = localStorage.getItem('jisr_saved_searches');
    if (saved) {
      try {
        setSavedSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved searches', e);
      }
    }
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const parsePrice = (priceStr: string) => {
    if (priceStr === 'راتب مجزي') return 0;
    return parseInt(priceStr.replace(/[^\d]/g, ''), 10) || 0;
  };

  const filteredListings = listings.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'الكل' || item.category === selectedCategory;
    const matchesLocation = selectedLocation === 'الكل' || item.location.includes(selectedLocation);
    const matchesDistrict = selectedDistrict === 'الكل' || item.location.includes(selectedDistrict);
    
    const price = parsePrice(item.price);
    const minPrice = priceRange.min === '' ? 0 : parseInt(priceRange.min, 10);
    const maxPrice = priceRange.max === '' ? Infinity : parseInt(priceRange.max, 10);
    const matchesPrice = price >= minPrice && price <= maxPrice;

    return matchesSearch && matchesCategory && matchesLocation && matchesDistrict && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === 'price-low') {
      return parsePrice(a.price) - parsePrice(b.price);
    } else if (sortBy === 'price-high') {
      return parsePrice(b.price) - parsePrice(a.price);
    } else if (sortBy === 'newest') {
      // Since we don't have actual dates, we use ID as a proxy for newest (assuming higher ID is newer)
      return b.id - a.id;
    }
    return 0;
  });

  const handleAddListing = () => {
    if (onRequireAuth) {
      onRequireAuth(() => {
        setShowAddModal(true);
      });
    }
  };

  const submitNewAd = async () => {
    if (!newAdData.title || !newAdData.price || !newAdData.description) {
      setNotification('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: (window as any).currentUser?.id || 1, // Fallback if not available
          ...newAdData,
          location: `${newAdData.location}، ${newAdData.district}`
        })
      });

      if (response.ok) {
        setNotification('تم إرسال إعلانك بنجاح. سيظهر بعد مراجعة الإدارة.');
        setShowAddModal(false);
        setNewAdData({
          title: '',
          description: '',
          price: '',
          location: 'إسطنبول',
          district: '',
          category: 'سكن',
          image: ''
        });
        fetchListings();
      }
    } catch (error) {
      setNotification('فشل إرسال الإعلان');
    }
  };

  const handleApproveListing = async (id: number) => {
    try {
      const response = await fetch(`/api/listings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'نشط' })
      });
      if (response.ok) {
        setNotification('تمت الموافقة على الإعلان');
        fetchListings();
      }
    } catch (error) {
      setNotification('فشل تحديث الإعلان');
    }
  };

  const handleToggleFeatured = async (id: number, current: boolean) => {
    try {
      const response = await fetch(`/api/listings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !current })
      });
      if (response.ok) {
        setNotification('تم تحديث حالة تمييز الإعلان');
        fetchListings();
      }
    } catch (error) {
      setNotification('فشل تحديث الإعلان');
    }
  };

  const handleShare = (ad: any) => {
    if (onRequireAuth) {
      onRequireAuth(() => {
        setShareAd(ad);
      });
    }
  };

  const shareViaEmail = (ad: any) => {
    const subject = encodeURIComponent(`إعلان مميز على جسر: ${ad.title}`);
    const body = encodeURIComponent(`مرحباً،\n\nلقد وجدت هذا الإعلان المثير للاهتمام على منصة جسر:\n\n${ad.title}\nالسعر: ${ad.price}\nالموقع: ${ad.location}\n\nيمكنك مشاهدته هنا: ${window.location.href}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const shareViaWhatsApp = (ad: any) => {
    const text = encodeURIComponent(`لقد وجدت هذا الإعلان على منصة جسر:\n*${ad.title}*\nالسعر: ${ad.price}\nالموقع: ${ad.location}\n\n${window.location.href}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const shareViaFacebook = (ad: any) => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  const shareViaTwitter = (ad: any) => {
    const text = encodeURIComponent(`إعلان مميز على جسر: ${ad.title}`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const copyToClipboard = (ad: any) => {
    const text = `${ad.title} - ${ad.price} - ${window.location.href}`;
    navigator.clipboard.writeText(text).then(() => {
      setNotification('تم نسخ رابط الإعلان بنجاح!');
      setShareAd(null);
    });
  };

  const handleChat = (recipient: {id: number, name: string}) => {
    if (onOpenChat) {
      onOpenChat(recipient);
    }
  };

  const handleDeleteListing = async (id: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الإعلان؟')) {
      try {
        const response = await fetch(`/api/listings/${id}`, { method: 'DELETE' });
        if (response.ok) {
          setNotification('تم حذف الإعلان بنجاح');
          fetchListings();
        }
      } catch (error) {
        setNotification('فشل حذف الإعلان');
      }
    }
  };

  const handleFavorite = (title: string) => {
    if (onRequireAuth) {
      onRequireAuth(() => {
        setNotification(`تمت إضافة "${title}" إلى المفضلة`);
      });
    }
  };

  const handleSearchSubmit = (term: string) => {
    setSearchTerm(term);
    if (term.trim() && !recentSearches.includes(term)) {
      setRecentSearches(prev => [term, ...prev.slice(0, 4)]);
    }
    setIsSearchFocused(false);
  };

  const handleSaveSearch = () => {
    const newSearch = {
      id: Date.now(),
      name: searchTerm || selectedCategory || 'بحث مخصص',
      filters: {
        searchTerm,
        selectedCategory,
        selectedLocation,
        selectedDistrict,
        priceRange,
        sortBy
      },
      date: new Date().toLocaleDateString('ar-EG')
    };

    const updated = [newSearch, ...savedSearches];
    setSavedSearches(updated);
    localStorage.setItem('jisr_saved_searches', JSON.stringify(updated));
    setNotification('تم حفظ البحث بنجاح!');
  };

  const loadSavedSearch = (search: any) => {
    const { filters } = search;
    setSearchTerm(filters.searchTerm);
    setSelectedCategory(filters.selectedCategory);
    setSelectedLocation(filters.selectedLocation);
    setSelectedDistrict(filters.selectedDistrict);
    setPriceRange(filters.priceRange);
    setSortBy(filters.sortBy);
    setShowSavedSearches(false);
    setNotification(`تم تحميل البحث: ${search.name}`);
  };

  const deleteSavedSearch = (id: number) => {
    const updated = savedSearches.filter(s => s.id !== id);
    setSavedSearches(updated);
    localStorage.setItem('jisr_saved_searches', JSON.stringify(updated));
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500 relative">
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden p-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-extrabold text-slate-800">أضف إعلاناً جديداً</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">عنوان الإعلان</label>
                    <input 
                      type="text" 
                      value={newAdData.title}
                      onChange={(e) => setNewAdData({ ...newAdData, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="مثال: شقة للإيجار في الفاتح"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">السعر</label>
                    <input 
                      type="text" 
                      value={newAdData.price}
                      onChange={(e) => setNewAdData({ ...newAdData, price: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="مثال: ₺15,000"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">وصف الإعلان</label>
                  <textarea 
                    value={newAdData.description}
                    onChange={(e) => setNewAdData({ ...newAdData, description: e.target.value })}
                    rows={4}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="اكتب تفاصيل الإعلان هنا..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">التصنيف</label>
                    <select 
                      value={newAdData.category}
                      onChange={(e) => setNewAdData({ ...newAdData, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="سكن">سكن وإقامة</option>
                      <option value="أثاث">أثاث ومستعمل</option>
                      <option value="وظائف">وظائف وعمل</option>
                      <option value="سيارات">سيارات ومركبات</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">المدينة</label>
                    <select 
                      value={newAdData.location}
                      onChange={(e) => setNewAdData({ ...newAdData, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="إسطنبول">إسطنبول</option>
                      <option value="مرسين">مرسين</option>
                      <option value="أنقرة">أنقرة</option>
                      <option value="بورصة">بورصة</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">الحي / المنطقة</label>
                    <input 
                      type="text" 
                      value={newAdData.district}
                      onChange={(e) => setNewAdData({ ...newAdData, district: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="مثال: الفاتح"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">رابط الصورة (اختياري)</label>
                  <input 
                    type="text" 
                    value={newAdData.image}
                    onChange={(e) => setNewAdData({ ...newAdData, image: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="https://..."
                  />
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    onClick={submitNewAd}
                    className="flex-1 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                  >
                    نشر الإعلان
                  </button>
                  <button 
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-50 flex items-center gap-3 px-6 py-4 bg-jisr-blue text-white rounded-2xl shadow-2xl border border-white/10 backdrop-blur-md"
          >
            <CheckCircle2 size={20} className="text-emerald-400" />
            <span className="font-bold text-sm">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ad Details Modal */}
      <AnimatePresence>
        {shareAd && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-extrabold text-slate-800">أخبر صديقاً عن هذا الإعلان</h3>
                <button 
                  onClick={() => setShareAd(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 mb-6">
                  <img src={shareAd.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate">{shareAd.title}</p>
                    <p className="text-jisr-orange font-bold text-sm">{shareAd.price}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => shareViaWhatsApp(shareAd)}
                    className="flex flex-col items-center gap-2 p-4 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-all group"
                  >
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <MessageCircle size={24} />
                    </div>
                    <span className="text-xs font-bold">واتساب</span>
                  </button>
                  <button 
                    onClick={() => shareViaEmail(shareAd)}
                    className="flex flex-col items-center gap-2 p-4 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-100 transition-all group"
                  >
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <Mail size={24} />
                    </div>
                    <span className="text-xs font-bold">بريد إلكتروني</span>
                  </button>
                  <button 
                    onClick={() => shareViaFacebook(shareAd)}
                    className="flex flex-col items-center gap-2 p-4 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 transition-all group"
                  >
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <Facebook size={24} />
                    </div>
                    <span className="text-xs font-bold">فيسبوك</span>
                  </button>
                  <button 
                    onClick={() => shareViaTwitter(shareAd)}
                    className="flex flex-col items-center gap-2 p-4 bg-sky-50 text-sky-600 rounded-2xl hover:bg-sky-100 transition-all group"
                  >
                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <Twitter size={24} />
                    </div>
                    <span className="text-xs font-bold">تويتر (X)</span>
                  </button>
                </div>

                <button 
                  onClick={() => copyToClipboard(shareAd)}
                  className="w-full flex items-center justify-center gap-3 py-4 mt-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  <Link size={20} />
                  نسخ الرابط
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden p-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-extrabold text-slate-800">أضف إعلاناً جديداً</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">عنوان الإعلان</label>
                    <input 
                      type="text" 
                      value={newAdData.title}
                      onChange={(e) => setNewAdData({ ...newAdData, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="مثال: شقة للإيجار في الفاتح"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">السعر</label>
                    <input 
                      type="text" 
                      value={newAdData.price}
                      onChange={(e) => setNewAdData({ ...newAdData, price: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="مثال: ₺15,000"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">وصف الإعلان</label>
                  <textarea 
                    value={newAdData.description}
                    onChange={(e) => setNewAdData({ ...newAdData, description: e.target.value })}
                    rows={4}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="اكتب تفاصيل الإعلان هنا..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">التصنيف</label>
                    <select 
                      value={newAdData.category}
                      onChange={(e) => setNewAdData({ ...newAdData, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="سكن">سكن وإقامة</option>
                      <option value="أثاث">أثاث ومستعمل</option>
                      <option value="وظائف">وظائف وعمل</option>
                      <option value="سيارات">سيارات ومركبات</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">المدينة</label>
                    <select 
                      value={newAdData.location}
                      onChange={(e) => setNewAdData({ ...newAdData, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="إسطنبول">إسطنبول</option>
                      <option value="مرسين">مرسين</option>
                      <option value="أنقرة">أنقرة</option>
                      <option value="بورصة">بورصة</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">الحي / المنطقة</label>
                    <input 
                      type="text" 
                      value={newAdData.district}
                      onChange={(e) => setNewAdData({ ...newAdData, district: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="مثال: الفاتح"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">رابط الصورة (اختياري)</label>
                  <input 
                    type="text" 
                    value={newAdData.image}
                    onChange={(e) => setNewAdData({ ...newAdData, image: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="https://..."
                  />
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    onClick={submitNewAd}
                    className="flex-1 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                  >
                    نشر الإعلان
                  </button>
                  <button 
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedAd && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
            >
              <div className="md:w-1/2 h-64 md:h-auto relative">
                <img 
                  src={selectedAd.image} 
                  alt={selectedAd.title} 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => setSelectedAd(null)}
                  className="absolute top-6 right-6 p-2 bg-white/90 backdrop-blur-md rounded-xl text-slate-400 hover:text-slate-600 shadow-lg transition-all md:hidden"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <span className="text-jisr-orange font-extrabold text-3xl">{selectedAd.price}</span>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Clock size={14} />
                      <span>{selectedAd.time}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedAd(null)}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all hidden md:block"
                  >
                    <X size={24} />
                  </button>
                </div>

                <h2 className="text-2xl font-extrabold text-slate-800 mb-6 leading-tight">
                  {selectedAd.title}
                </h2>

                <div className="space-y-6 mb-8">
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">الموقع</p>
                      <p className="font-bold">{selectedAd.location}</p>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-3xl space-y-4">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      هذا الإعلان متاح حالياً في السوق. يمكنك التواصل مع المعلن مباشرة للاستفسار عن التفاصيل أو لترتيب موعد للمعاينة والشراء.
                    </p>
                    <div className="flex items-center gap-4 pt-4 border-t border-slate-200">
                      <div className="w-12 h-12 bg-jisr-orange/10 rounded-full flex items-center justify-center text-jisr-orange font-bold text-lg">
                        {selectedAd.user?.[0] || 'م'}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800">{selectedAd.user || 'معلن موثق'}</p>
                        {selectedAd.isVerified && (
                          <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
                            <CheckCircle2 size={12} />
                            حساب موثق
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => handleChat({ id: selectedAd.userId, name: selectedAd.userName || selectedAd.user })}
                    className="flex items-center justify-center gap-2 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                  >
                    <MessageCircle size={20} />
                    تواصل الآن
                  </button>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleFavorite(selectedAd.title)}
                      className="flex-1 flex items-center justify-center bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all"
                    >
                      <Heart size={20} />
                    </button>
                    <button 
                      onClick={() => handleShare(selectedAd)}
                      className="flex-1 flex items-center justify-center bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all"
                    >
                      <Share2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Saved Searches Dropdown */}
      <AnimatePresence>
        {showSavedSearches && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-24 left-8 right-8 md:left-auto md:right-8 md:w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 z-[60] overflow-hidden"
          >
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Bookmark size={18} className="text-jisr-orange" />
                عمليات البحث المحفوظة
              </h3>
              <button onClick={() => setShowSavedSearches(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {savedSearches.length > 0 ? (
                savedSearches.map((search) => (
                  <div key={search.id} className="group flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl transition-colors">
                    <button 
                      onClick={() => loadSavedSearch(search)}
                      className="flex-1 text-right"
                    >
                      <p className="font-bold text-sm text-slate-700 truncate">{search.name}</p>
                      <p className="text-[10px] text-slate-400">{search.date}</p>
                    </button>
                    <button 
                      onClick={() => deleteSavedSearch(search.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center space-y-3">
                  <Bookmark size={32} className="mx-auto text-slate-200" />
                  <p className="text-xs text-slate-400 font-medium">لا توجد عمليات بحث محفوظة</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex-1 w-full max-w-2xl relative group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-jisr-orange transition-colors" size={20} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit(searchTerm)}
            placeholder="ما الذي تبحث عنه اليوم؟ (سكن، أثاث، وظائف...)" 
            className="w-full bg-white border border-slate-100 rounded-2xl py-4 pr-12 pl-6 shadow-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none transition-all"
          />

          {/* Search Suggestions Dropdown */}
          <AnimatePresence>
            {isSearchFocused && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50"
              >
                <div className="p-4 space-y-6">
                  {recentSearches.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-2">
                        <History size={14} />
                        <span>عمليات البحث الأخيرة</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recentSearches.map((search, idx) => (
                          <button 
                            key={idx}
                            onClick={() => handleSearchSubmit(search)}
                            className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-colors"
                          >
                            {search}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {savedSearches.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                          <Bookmark size={14} />
                          <span>عمليات البحث المحفوظة</span>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowSavedSearches(true);
                          }}
                          className="text-[10px] font-bold text-jisr-orange hover:underline"
                        >
                          عرض الكل
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-1">
                        {savedSearches.slice(0, 3).map((search) => (
                          <button 
                            key={search.id}
                            onClick={() => loadSavedSearch(search)}
                            className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors text-right"
                          >
                            <span className="text-sm font-bold text-slate-700">{search.name}</span>
                            <span className="text-[10px] text-slate-400">{search.date}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 px-2">
                      <TrendingUp size={14} />
                      <span>تصنيفات شائعة</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {popularCategories.map((cat, idx) => (
                        <button 
                          key={idx}
                          onClick={() => {
                            setSelectedCategory(cat.name);
                            setSearchTerm('');
                            setIsSearchFocused(false);
                          }}
                          className="flex items-center gap-3 p-3 bg-white border border-slate-50 hover:border-jisr-orange/30 hover:bg-jisr-orange/5 rounded-xl text-sm font-bold text-slate-700 transition-all text-right"
                        >
                          <div className="w-8 h-8 rounded-lg bg-jisr-orange/10 text-jisr-orange flex items-center justify-center shrink-0">
                            {cat.icon}
                          </div>
                          <span className="truncate">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex gap-3 w-full lg:w-auto">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 border rounded-2xl font-bold transition-all",
              showFilters ? "bg-jisr-blue text-white border-jisr-blue shadow-lg shadow-jisr-blue/20" : "bg-white border-slate-100 text-slate-600 hover:bg-slate-50"
            )}
          >
            <Filter size={20} />
            تصفية
          </button>
          <button 
            onClick={() => setShowSavedSearches(!showSavedSearches)}
            className={cn(
              "p-4 border rounded-2xl font-bold transition-all relative",
              showSavedSearches ? "bg-jisr-blue text-white border-jisr-blue shadow-lg shadow-jisr-blue/20" : "bg-white border-slate-100 text-slate-400 hover:text-jisr-orange hover:bg-slate-50"
            )}
            title="عمليات البحث المحفوظة"
          >
            <Bookmark size={20} />
            {savedSearches.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-jisr-orange text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
                {savedSearches.length}
              </span>
            )}
          </button>
          <button 
            onClick={handleAddListing}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-8 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
          >
            <Plus size={20} />
            أضف إعلانك
          </button>
        </div>
      </div>

      {/* Quick Saved Searches Bar */}
      {savedSearches.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 shrink-0 px-2">
            <Bookmark size={14} className="text-jisr-orange" />
            <span>عمليات البحث المحفوظة:</span>
          </div>
          <div className="flex gap-2">
            {savedSearches.slice(0, 5).map((search) => (
              <button 
                key={search.id}
                onClick={() => loadSavedSearch(search)}
                className="px-4 py-2 bg-white border border-slate-100 hover:border-jisr-orange/30 hover:bg-jisr-orange/5 text-slate-600 rounded-full text-xs font-bold transition-all shrink-0 shadow-sm flex items-center gap-2"
              >
                {search.name}
              </button>
            ))}
            {savedSearches.length > 5 && (
              <button 
                onClick={() => setShowSavedSearches(true)}
                className="px-4 py-2 text-jisr-orange text-xs font-bold hover:underline shrink-0"
              >
                +{savedSearches.length - 5} أخرى
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">التصنيف</label>
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                >
                  <option value="الكل">كل التصنيفات</option>
                  <option value="سكن">سكن وإقامة</option>
                  <option value="أثاث">أثاث ومستعمل</option>
                  <option value="وظائف">وظائف وعمل</option>
                  <option value="سيارات">سيارات ومركبات</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">المدينة</label>
                <select 
                  value={selectedLocation}
                  onChange={(e) => {
                    setSelectedLocation(e.target.value);
                    setSelectedDistrict('الكل');
                  }}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                >
                  <option value="الكل">كل المدن</option>
                  <option value="إسطنبول">إسطنبول</option>
                  <option value="مرسين">مرسين</option>
                  <option value="أنقرة">أنقرة</option>
                  <option value="بورصة">بورصة</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">المنطقة / الحي</label>
                <select 
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  disabled={selectedLocation === 'الكل'}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="الكل">كل المناطق</option>
                  {selectedLocation !== 'الكل' && districtsMap[selectedLocation]?.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">ترتيب حسب</label>
                <div className="relative">
                  <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 pr-5 pl-10 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700 appearance-none"
                  >
                    <option value="newest">الأحدث أولاً</option>
                    <option value="price-low">السعر: من الأقل للأعلى</option>
                    <option value="price-high">السعر: من الأعلى للأقل</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2 md:col-span-1 lg:col-span-1">
                <label className="text-xs font-bold text-slate-500 mr-2">نطاق السعر (₺)</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="number" 
                    placeholder="من"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                    className="flex-1 bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                  />
                  <span className="text-slate-300">-</span>
                  <input 
                    type="number" 
                    placeholder="إلى"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                    className="flex-1 bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                  />
                </div>
              </div>
              <div className="md:col-span-3 lg:col-span-4 flex justify-between items-center pt-4 border-t border-slate-50">
                <button 
                  onClick={handleSaveSearch}
                  className="flex items-center gap-2 px-4 py-2 bg-jisr-orange/10 text-jisr-orange rounded-xl text-xs font-bold hover:bg-jisr-orange hover:text-white transition-all"
                >
                  <Save size={16} />
                  حفظ هذا البحث
                </button>
                <button 
                  onClick={() => {
                    setSelectedCategory('الكل');
                    setSelectedLocation('الكل');
                    setSelectedDistrict('الكل');
                    setPriceRange({ min: '', max: '' });
                    setSearchTerm('');
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-jisr-orange hover:underline"
                >
                  إعادة تعيين كافة الفلاتر
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredListings.length > 0 ? (
          filteredListings.map((item) => (
            <div 
              key={item.id} 
              className={cn(
                "bg-white rounded-3xl shadow-sm border overflow-hidden group hover:shadow-xl transition-all duration-300 flex flex-col relative",
                item.isFeatured ? "border-amber-400 ring-1 ring-amber-400/20" : "border-slate-100"
              )}
            >
              {item.isFeatured && (
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1 px-3 py-1 bg-amber-400 text-white rounded-lg text-[10px] font-bold shadow-lg shadow-amber-400/20">
                  <Star size={12} className="fill-white" />
                  إعلان مميز
                </div>
              )}
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className={cn(
                  "absolute top-4 right-4 px-3 py-1 backdrop-blur-sm rounded-lg text-[10px] font-bold text-white uppercase tracking-wider",
                  item.isFeatured ? "hidden" : "bg-jisr-blue/90"
                )}>
                  {item.category}
                </div>
                <button 
                  onClick={() => handleFavorite(item.title)}
                  className="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur-sm rounded-xl text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Heart size={18} />
                </button>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-jisr-orange font-extrabold text-lg">{item.price}</span>
                  <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                    <Clock size={12} />
                    {item.time}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-800 leading-snug mb-4 line-clamp-2">{item.title}</h3>
                
                <div className="mt-auto space-y-4">
                  <div className="flex items-center gap-2 text-slate-500 text-xs">
                    <MapPin size={14} className="text-slate-400" />
                    <span>{item.location}</span>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold text-slate-500 overflow-hidden">
                        {item.userAvatar ? (
                          <img src={item.userAvatar} alt={item.user} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          item.user[0]
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-700">{item.user}</span>
                        {item.isVerified && (
                          <span className="text-[8px] text-emerald-500 font-bold flex items-center gap-0.5">
                            <Tag size={8} />
                            موثق
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => setSelectedAd(item)}
                        className="px-4 py-2 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg hover:bg-jisr-blue hover:text-white transition-all"
                      >
                        التفاصيل
                      </button>
                      {viewMode === 'admin' && (
                        <>
                          <button 
                            onClick={() => handleToggleFeatured(item.id)}
                            className={cn(
                              "p-2 rounded-lg transition-colors",
                              item.isFeatured ? "bg-amber-100 text-amber-600" : "bg-slate-100 text-slate-400"
                            )}
                            title={item.isFeatured ? "إزالة من المميزة" : "إضافة للمميزة"}
                          >
                            <Star size={16} className={item.isFeatured ? "fill-amber-600" : ""} />
                          </button>
                          <button 
                            onClick={() => handleDeleteListing(item.id)}
                            className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors"
                            title="حذف الإعلان"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => handleShare(item)}
                        className="p-2 text-slate-400 hover:text-jisr-blue hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        <Share2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleChat({ id: item.userId, name: item.userName || item.user })}
                        className="p-2 text-jisr-orange hover:bg-jisr-orange/5 rounded-lg transition-colors"
                      >
                        <MessageCircle size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center">
            <p className="text-slate-400 text-lg font-bold">لا توجد إعلانات تطابق بحثك حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
};
