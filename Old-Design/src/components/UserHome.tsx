import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Building2, 
  UserRoundSearch, 
  Store, 
  UsersRound, 
  ArrowRight,
  Star,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  Calendar,
  ExternalLink,
  X,
  MessageCircle,
  Share2,
  Heart,
  Clock,
  CheckCircle2,
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const categories = [
  { id: 'housing', name: 'سكن وإقامة', icon: <Building2 size={24} />, color: 'bg-blue-50 text-blue-600' },
  { id: 'jobs', name: 'وظائف وعمل', icon: <UserRoundSearch size={24} />, color: 'bg-emerald-50 text-emerald-600' },
  { id: 'market', name: 'سوق ومستعمل', icon: <Store size={24} />, color: 'bg-amber-50 text-amber-600' },
  { id: 'health', name: 'خدمات صحية', icon: <Heart size={24} />, color: 'bg-rose-50 text-rose-600' },
  { id: 'education', name: 'خدمات تعليمية', icon: <GraduationCap size={24} />, color: 'bg-indigo-50 text-indigo-600' },
];

const newsItems = [
  { title: 'تسهيلات جديدة في استخراج الإقامة العقارية للمصريين', date: '8 مارس 2026', category: 'قانوني', type: 'news' },
  { title: 'تجمع الجالية المصرية السنوي في حديقة أميرجان', date: '15 مارس 2026', category: 'فعاليات', type: 'news' },
];

export const UserHome = ({ 
  user,
  onNavigate, 
  onRequireAuth, 
  onOpenChat,
  listings,
  places
}: { 
  user?: any,
  onNavigate: (tab: string, params?: any) => void, 
  onRequireAuth?: (action: () => void) => void, 
  onOpenChat?: (recipient: { id: number; name: string }) => void,
  listings: any[],
  places: any[]
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedAd, setSelectedAd] = useState<any>(null);
  const adsScrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const featuredAds = useMemo(() => {
    return listings.filter(ad => ad.isFeatured).slice(0, 10);
  }, [listings]);

  // Duplicate ads for seamless loop if more than 3
  const displayAds = useMemo(() => {
    if (featuredAds.length > 3) {
      return [...featuredAds, ...featuredAds];
    }
    return featuredAds;
  }, [featuredAds]);

  // Auto-scroll effect
  useEffect(() => {
    if (featuredAds.length <= 3 || isHovered || isDragging) return;

    const scrollContainer = adsScrollRef.current;
    if (!scrollContainer) return;

    let animationFrameId: number;
    
    const animate = () => {
      if (isHovered || isDragging) return;

      // In RTL, scrolling "left to right" means moving towards the right (scrollLeft increases towards 0)
      // or moving towards the left (scrollLeft decreases). 
      // The user said "from left to right", which usually means items move right.
      // We'll scroll by a small amount each frame.
      scrollContainer.scrollLeft -= 0.5; // Move towards the left (showing items on the left)

      const maxScroll = scrollContainer.scrollWidth / 2;
      
      // Reset for seamless loop
      // In RTL, scrollLeft is negative. If it goes beyond -maxScroll, reset to 0.
      if (Math.abs(scrollContainer.scrollLeft) >= maxScroll) {
        scrollContainer.scrollLeft = 0;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [featuredAds.length, isHovered, isDragging]);

  const scrollAds = (direction: 'left' | 'right') => {
    if (adsScrollRef.current) {
      const { scrollLeft, clientWidth } = adsScrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      adsScrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!adsScrollRef.current || featuredAds.length <= 3) return;
    setIsDragging(true);
    setStartX(e.pageX - adsScrollRef.current.offsetLeft);
    setScrollLeft(adsScrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !adsScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - adsScrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    adsScrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    const results: any[] = [];

    // Search in categories
    categories.forEach(cat => {
      if (cat.name.toLowerCase().includes(query)) {
        results.push({ ...cat, type: 'category', title: cat.name });
      }
    });

    // Search in ads
    listings.forEach(ad => {
      if (ad.title.toLowerCase().includes(query) || ad.location.toLowerCase().includes(query)) {
        results.push({ ...ad, type: 'ad' });
      }
    });

    // Search in news
    newsItems.forEach(news => {
      if (news.title.toLowerCase().includes(query) || news.category.toLowerCase().includes(query)) {
        results.push({ ...news, type: 'news' });
      }
    });

    return results.slice(0, 6); // Limit results
  }, [searchQuery, listings]);

  const handleResultClick = (result: any) => {
    setSearchQuery('');
    setIsSearchFocused(false);
    
    if (result.type === 'category') {
      if (result.id === 'market' || result.id === 'jobs') onNavigate('marketplace');
      else if (result.id === 'housing') onNavigate('directory', { category: 'عقارات' });
      else if (result.id === 'health') onNavigate('directory', { category: 'صحة' });
      else if (result.id === 'education') onNavigate('directory', { category: 'تعليم' });
    } else if (result.type === 'ad') {
      onNavigate('marketplace');
    } else if (result.type === 'news') {
      // In a real app, navigate to news detail
      alert(`فتح الخبر: ${result.title}`);
    }
  };

  const handleChat = (recipient: { id: number; name: string }) => {
    if (onOpenChat) {
      onOpenChat(recipient);
      setSelectedAd(null);
    }
  };

  const categoryCounts = useMemo(() => {
    return {
      housing: places.filter(p => p.category === 'عقارات').length,
      jobs: listings.filter(l => l.category === 'وظائف').length,
      market: listings.filter(l => l.category !== 'وظائف').length,
      health: places.filter(p => p.category === 'صحة').length,
      education: places.filter(p => p.category === 'تعليم').length,
    };
  }, [places, listings]);

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-700 relative">
      {user?.isLoggedIn && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-jisr-blue to-jisr-blue/90 p-6 rounded-[2rem] text-white flex items-center justify-between shadow-xl shadow-jisr-blue/10"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
              <CheckCircle2 className="text-jisr-orange" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold">أهلاً بك مجدداً، {user.name}! 👋</h2>
              <p className="text-sm text-white/70">سعداء برؤيتك مرة أخرى في مجتمع جسر.</p>
            </div>
          </div>
          {!user.isVerified && (
            <button 
              onClick={() => onNavigate('settings')}
              className="px-6 py-3 bg-jisr-orange text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-all shadow-lg shadow-jisr-orange/20 flex items-center gap-2"
            >
              <ShieldCheck size={18} />
              <span>وثق حسابك الآن</span>
            </button>
          )}
        </motion.div>
      )}

      {/* Ad Details Modal */}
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
                      <span>نشر منذ يومين</span>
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
                      هذا الإعلان هو أحد الإعلانات المميزة في منصة جسر. تواصل مع المعلن مباشرة للحصول على مزيد من المعلومات أو لترتيب موعد للمعاينة.
                    </p>
                    <div className="flex items-center gap-4 pt-4 border-t border-slate-200">
                      <div className="w-12 h-12 bg-jisr-orange/10 rounded-full flex items-center justify-center text-jisr-orange font-bold text-lg">
                        {selectedAd.user?.[0] || 'م'}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800">{selectedAd.user || 'معلن موثق'}</p>
                        <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
                          <CheckCircle2 size={12} />
                          حساب موثق
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => handleChat({ id: selectedAd.userId || 0, name: selectedAd.user || 'المعلن' })}
                    className="flex items-center justify-center gap-2 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                  >
                    <MessageCircle size={20} />
                    تواصل الآن
                  </button>
                  <div className="flex gap-2">
                    <button className="flex-1 flex items-center justify-center bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all">
                      <Heart size={20} />
                    </button>
                    <button className="flex-1 flex items-center justify-center bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all">
                      <Share2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-[500px] rounded-[3rem] overflow-hidden">
        <img 
          src="https://picsum.photos/seed/istanbul/1920/1080" 
          alt="Istanbul" 
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-jisr-blue/80 to-transparent flex items-center px-12">
          <div className="max-w-2xl text-white space-y-6">
            <h1 className="text-5xl font-extrabold leading-tight">
              جسر - دليلك الشامل <br />
              <span className="text-jisr-orange">للحياة والعمل في تركيا</span>
            </h1>
            <p className="text-lg text-slate-100 opacity-90">
              نحن هنا لنربطك بكل ما تحتاجه؛ من السكن والوظائف إلى تجمعات المصريين والخدمات القانونية.
            </p>
            <div className="relative max-w-xl group">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-jisr-orange transition-colors" size={24} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                placeholder="ابحث عن سكن، وظيفة، أو خدمة..." 
                className="w-full bg-white/95 backdrop-blur-sm border-none rounded-2xl py-5 pr-14 pl-6 text-slate-800 shadow-2xl outline-none focus:ring-4 focus:ring-jisr-orange/20 transition-all"
              />
              <button className="absolute left-3 top-1/2 -translate-y-1/2 bg-jisr-orange text-white px-6 py-2 rounded-xl font-bold hover:bg-orange-600 transition-all">
                بحث
              </button>

              {/* Search Results Dropdown */}
              {isSearchFocused && searchQuery.trim() && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  {searchResults.length > 0 ? (
                    <div className="py-2">
                      {searchResults.map((result, idx) => (
                        <button
                          key={`${result.type}-${idx}`}
                          onClick={() => handleResultClick(result)}
                          className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors text-right border-b border-slate-50 last:border-none"
                        >
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            result.type === 'category' ? "bg-jisr-orange/10 text-jisr-orange" :
                            result.type === 'ad' ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
                          )}>
                            {result.type === 'category' ? <Search size={18} /> :
                             result.type === 'ad' ? <Store size={18} /> : <Newspaper size={18} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-800 truncate">{result.title}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                              {result.type === 'category' ? 'قسم' : result.type === 'ad' ? 'إعلان' : 'خبر'}
                              {result.location && ` • ${result.location}`}
                              {result.category && ` • ${result.category}`}
                            </p>
                          </div>
                          <ExternalLink size={14} className="text-slate-300" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-slate-400 text-sm">لا توجد نتائج تطابق بحثك</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-6">
        {categories.map((cat) => (
          <div 
            key={cat.id} 
            onClick={() => {
              if (cat.id === 'market' || cat.id === 'jobs') onNavigate('marketplace');
              else if (cat.id === 'housing') onNavigate('directory', { category: 'عقارات' });
              else if (cat.id === 'health') onNavigate('directory', { category: 'صحة' });
              else if (cat.id === 'education') onNavigate('directory', { category: 'تعليم' });
            }}
            className="group cursor-pointer bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all text-center"
          >
            <div className={cn("w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform", cat.color)}>
              {cat.icon}
            </div>
            <h3 className="font-bold text-slate-800">{cat.name}</h3>
            <p className="text-xs text-slate-400 mt-2">
              {categoryCounts[cat.id as keyof typeof categoryCounts] > 0 
                ? `تصفح ${categoryCounts[cat.id as keyof typeof categoryCounts]} إعلان`
                : 'لا توجد إعلانات حالياً'}
            </p>
          </div>
        ))}
      </section>

      {/* Featured Marketplace */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">إعلانات مميزة</h2>
            <p className="text-slate-400 mt-1">أفضل العروض المختارة لك اليوم</p>
          </div>
          <button 
            onClick={() => onNavigate('marketplace')}
            className="flex items-center gap-2 text-jisr-orange font-bold hover:underline"
          >
            عرض كل السوق
            <ChevronLeft size={20} />
          </button>
        </div>

        <div className="relative group/slider">
          {featuredAds.length > 3 && (
            <>
              <button 
                onClick={() => scrollAds('right')}
                className="absolute -right-4 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/90 backdrop-blur-md border border-slate-100 rounded-full text-slate-600 hover:text-jisr-orange hover:shadow-xl transition-all opacity-0 group-hover/slider:opacity-100 shadow-lg hidden md:flex"
              >
                <ChevronRight size={24} />
              </button>
              <button 
                onClick={() => scrollAds('left')}
                className="absolute -left-4 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/90 backdrop-blur-md border border-slate-100 rounded-full text-slate-600 hover:text-jisr-orange hover:shadow-xl transition-all opacity-0 group-hover/slider:opacity-100 shadow-lg hidden md:flex"
              >
                <ChevronLeft size={24} />
              </button>
            </>
          )}

          <div 
            ref={adsScrollRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={() => {
              handleMouseLeave();
              setIsHovered(false);
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            className={cn(
              "flex gap-8 overflow-x-auto pb-4 scrollbar-hide cursor-grab active:cursor-grabbing",
              featuredAds.length <= 3 ? "md:grid md:grid-cols-3" : ""
            )}
          >
            {displayAds.map((ad, idx) => (
              <div 
                key={`${ad.id}-${idx}`} 
                className="min-w-[300px] md:min-w-[calc(33.333%-1.35rem)] bg-amber-50/30 rounded-[2.5rem] shadow-md border-2 border-amber-300 overflow-hidden group hover:shadow-xl transition-all relative select-none"
              >
                <div className="absolute top-4 right-4 z-10 bg-amber-400 text-white px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-lg">
                  <Star size={12} className="fill-white" />
                  إعلان مميز
                </div>
                <div className="h-52 overflow-hidden pointer-events-none">
                  <img 
                    src={ad.image} 
                    alt={ad.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-jisr-orange font-extrabold text-xl">{ad.price}</span>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      <MapPin size={12} />
                      {ad.location}
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-800 line-clamp-2 mb-4 h-12 leading-snug">{ad.title}</h3>
                  <button 
                    onClick={() => setSelectedAd(ad)}
                    className="w-full py-3 bg-slate-50 text-slate-600 font-bold rounded-xl hover:bg-jisr-blue hover:text-white transition-all"
                  >
                    التفاصيل
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News & Updates */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3">
              <Newspaper className="text-jisr-orange" />
              أحدث الأخبار
            </h2>
            <button className="text-sm font-bold text-slate-400 hover:text-jisr-orange transition-colors">المزيد</button>
          </div>
          <div className="space-y-8">
            {newsItems.map((news, i) => (
              <div key={i} className="flex gap-6 group cursor-pointer">
                <div className="w-32 h-24 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0">
                  <img src={`https://picsum.photos/seed/news${i}/200/150`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-jisr-orange uppercase tracking-widest">{news.category}</span>
                  <h3 className="font-bold text-slate-800 group-hover:text-jisr-orange transition-colors">{news.title}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <Calendar size={12} />
                    {news.date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-jisr-blue p-10 rounded-[3rem] text-white space-y-6 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <ShieldCheck size={48} className="text-jisr-orange" />
          <h2 className="text-2xl font-extrabold leading-tight">وثق حسابك الآن <br /> لتزيد من مصداقيتك</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            الحسابات الموثقة تحصل على ثقة أكبر بنسبة 80% في السوق وتظهر في مقدمة نتائج البحث.
          </p>
          <button 
            onClick={() => onRequireAuth?.(() => alert('أنت الآن في عملية التوثيق'))}
            className="w-full py-4 bg-white text-jisr-blue font-extrabold rounded-2xl hover:bg-jisr-orange hover:text-white transition-all shadow-xl"
          >
            ابدأ التوثيق الآن
          </button>
        </div>
      </section>
    </div>
  );
};
