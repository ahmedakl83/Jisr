import { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Building2, UserRoundSearch, Store, Heart,
  GraduationCap, Star, ShieldCheck, ChevronLeft,
  ChevronRight, Newspaper, Calendar, MessageCircle, Share2,
  Clock, CheckCircle2, X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

const categories = [
  { id: 'housing', name: 'سكن وإقامة', icon: <Building2 size={24} />, color: 'bg-blue-50 text-blue-600', link: '/directory?category=عقارات' },
  { id: 'jobs', name: 'وظائف وعمل', icon: <UserRoundSearch size={24} />, color: 'bg-emerald-50 text-emerald-600', link: '/marketplace?category=وظائف' },
  { id: 'market', name: 'سوق ومستعمل', icon: <Store size={24} />, color: 'bg-amber-50 text-amber-600', link: '/marketplace' },
  { id: 'health', name: 'خدمات صحية', icon: <Heart size={24} />, color: 'bg-rose-50 text-rose-600', link: '/directory?category=صحة' },
  { id: 'education', name: 'خدمات تعليمية', icon: <GraduationCap size={24} />, color: 'bg-indigo-50 text-indigo-600', link: '/directory?category=تعليم' },
];

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedAd, setSelectedAd] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const adsScrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    api.get('/listings?per_page=10').then(r => setListings(r.data.data || [])).catch((e) => console.error('listings error:', e));
    api.get('/news?per_page=4').then(r => { console.log('news response:', r.data); setNews(r.data.data || []); }).catch((e) => console.error('news error:', e));
  }, []);

  const featuredAds = useMemo(() => listings.filter((ad: any) => ad.is_featured).slice(0, 10), [listings]);
  const displayAds = useMemo(() => featuredAds.length > 3 ? [...featuredAds, ...featuredAds] : featuredAds, [featuredAds]);

  // Auto-scroll
  useEffect(() => {
    if (featuredAds.length <= 3 || isHovered || isDragging) return;
    const el = adsScrollRef.current;
    if (!el) return;
    let id: number;
    const animate = () => {
      el.scrollLeft -= 0.5;
      if (Math.abs(el.scrollLeft) >= el.scrollWidth / 2) el.scrollLeft = 0;
      id = requestAnimationFrame(animate);
    };
    id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [featuredAds.length, isHovered, isDragging]);

  const scrollAds = (dir: 'left' | 'right') => {
    if (!adsScrollRef.current) return;
    const { scrollLeft: sl, clientWidth } = adsScrollRef.current;
    adsScrollRef.current.scrollTo({ left: dir === 'left' ? sl - clientWidth : sl + clientWidth, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!adsScrollRef.current || featuredAds.length <= 3) return;
    setIsDragging(true);
    setStartX(e.pageX - adsScrollRef.current.offsetLeft);
    setScrollLeft(adsScrollRef.current.scrollLeft);
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !adsScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - adsScrollRef.current.offsetLeft;
    adsScrollRef.current.scrollLeft = scrollLeft - (x - startX) * 2;
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: any[] = [];
    categories.forEach(c => { if (c.name.toLowerCase().includes(q)) results.push({ ...c, type: 'category', title: c.name }); });
    listings.forEach(ad => { if (ad.title?.toLowerCase().includes(q)) results.push({ ...ad, type: 'ad' }); });
    news.forEach(n => { if (n.title?.toLowerCase().includes(q)) results.push({ ...n, type: 'news' }); });
    return results.slice(0, 6);
  }, [searchQuery, listings, news]);

  return (
    <div className="space-y-12 pb-20">
      {/* Welcome Banner */}
      {isAuthenticated && user && (
        <div className="bg-gradient-to-r from-jisr-blue to-jisr-blue/90 p-6 rounded-[2rem] text-white flex items-center justify-between shadow-xl shadow-jisr-blue/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
              <CheckCircle2 className="text-jisr-orange" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold">أهلاً بك مجدداً، {user.name}! 👋</h2>
              <p className="text-sm text-white/70">سعداء برؤيتك مرة أخرى في مجتمع جسر.</p>
            </div>
          </div>
          {!user.is_verified && (
            <button
              onClick={() => navigate('/profile')}
              className="px-6 py-3 bg-jisr-orange text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-all shadow-lg shadow-jisr-orange/20 flex items-center gap-2"
            >
              <ShieldCheck size={18} />
              <span>وثّق حسابك الآن</span>
            </button>
          )}
        </div>
      )}

      {/* Ad Modal */}
      {selectedAd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
            <div className="md:w-1/2 h-64 md:h-auto relative">
              {selectedAd.images?.[0] ? (
                <img src={selectedAd.images[0]} alt={selectedAd.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                  <Store size={64} />
                </div>
              )}
              <button onClick={() => setSelectedAd(null)} className="absolute top-6 right-6 p-2 bg-white/90 rounded-xl text-slate-400 hover:text-slate-600 shadow-lg md:hidden">
                <X size={24} />
              </button>
            </div>
            <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <span className="text-jisr-orange font-extrabold text-3xl">{selectedAd.price} ₺</span>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock size={14} />
                    <span>منذ يومين</span>
                  </div>
                </div>
                <button onClick={() => setSelectedAd(null)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl hidden md:block">
                  <X size={24} />
                </button>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-800 mb-6 leading-tight">{selectedAd.title}</h2>
              <div className="space-y-6 mb-8">
                {selectedAd.location && (
                  <div className="flex items-center gap-3 text-slate-600">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">الموقع</p>
                      <p className="font-bold">{selectedAd.location}</p>
                    </div>
                  </div>
                )}
                <div className="p-6 bg-slate-50 rounded-3xl">
                  <p className="text-sm text-slate-600 leading-relaxed">{selectedAd.description || 'تواصل مع المعلن مباشرة للحصول على مزيد من المعلومات.'}</p>
                  <div className="flex items-center gap-4 pt-4 border-t border-slate-200 mt-4">
                    <div className="w-12 h-12 bg-jisr-orange/10 rounded-full flex items-center justify-center text-jisr-orange font-bold text-lg">
                      {selectedAd.user?.name?.charAt(0) || 'م'}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{selectedAd.user?.name || 'معلن موثق'}</p>
                      {selectedAd.user?.is_verified && (
                        <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold">
                          <CheckCircle2 size={12} /> حساب موثق
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-auto grid grid-cols-2 gap-4">
                <Link
                  to={`/chat/${selectedAd.user_id}`}
                  className="flex items-center justify-center gap-2 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                >
                  <MessageCircle size={20} />
                  تواصل الآن
                </Link>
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
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative h-[500px] rounded-[3rem] overflow-hidden">
        <img
          src="/hero.jpeg"
          alt="إسطنبول"
          className="absolute inset-0 w-full h-full object-cover"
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
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                placeholder="ابحث عن سكن، وظيفة، أو خدمة..."
                className="w-full bg-white/95 backdrop-blur-sm border-none rounded-2xl py-5 pr-14 pl-6 text-slate-800 shadow-2xl outline-none focus:ring-4 focus:ring-jisr-orange/20 transition-all"
              />
              <button className="absolute left-3 top-1/2 -translate-y-1/2 bg-jisr-orange text-white px-6 py-2 rounded-xl font-bold hover:bg-orange-600 transition-all">
                بحث
              </button>
              {isSearchFocused && searchQuery.trim() && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="py-2">
                      {searchResults.map((r, i) => (
                        <button
                          key={i}
                          onClick={() => { setSearchQuery(''); navigate(r.link || '/marketplace'); }}
                          className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors text-right border-b border-slate-50 last:border-none"
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${r.type === 'category' ? 'bg-jisr-orange/10 text-jisr-orange' : r.type === 'ad' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            {r.type === 'category' ? <Search size={18} /> : r.type === 'ad' ? <Store size={18} /> : <Newspaper size={18} />}
                          </div>
                          <p className="font-bold text-slate-800 truncate">{r.title || r.name}</p>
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

      {/* Categories */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-6" style={{ direction: 'ltr' }}>
        {categories.map(cat => (
          <Link
            key={cat.id}
            to={cat.link}
            className="group bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all text-center"
            style={{ direction: 'rtl' }}
          >
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${cat.color}`}>
              {cat.icon}
            </div>
            <h3 className="font-bold text-slate-800">{cat.name}</h3>
          </Link>
        ))}
      </section>

      {/* Featured Ads */}
      {featuredAds.length > 0 && (
        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800">إعلانات مميزة</h2>
              <p className="text-slate-400 mt-1">أفضل العروض المختارة لك اليوم</p>
            </div>
            <Link to="/marketplace" className="flex items-center gap-2 text-jisr-orange font-bold hover:underline">
              عرض كل السوق
              <ChevronLeft size={20} />
            </Link>
          </div>
          <div className="relative group/slider">
            {featuredAds.length > 3 && (
              <>
                <button onClick={() => scrollAds('right')} className="absolute -right-4 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/90 backdrop-blur-md border border-slate-100 rounded-full text-slate-600 hover:text-jisr-orange hover:shadow-xl transition-all opacity-0 group-hover/slider:opacity-100 shadow-lg hidden md:flex">
                  <ChevronRight size={24} />
                </button>
                <button onClick={() => scrollAds('left')} className="absolute -left-4 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/90 backdrop-blur-md border border-slate-100 rounded-full text-slate-600 hover:text-jisr-orange hover:shadow-xl transition-all opacity-0 group-hover/slider:opacity-100 shadow-lg hidden md:flex">
                  <ChevronLeft size={24} />
                </button>
              </>
            )}
            <div
              ref={adsScrollRef}
              onMouseDown={handleMouseDown}
              onMouseLeave={() => { setIsDragging(false); setIsHovered(false); }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseUp={() => setIsDragging(false)}
              onMouseMove={handleMouseMove}
              className={`flex gap-8 overflow-x-auto pb-4 scrollbar-hide cursor-grab active:cursor-grabbing ${featuredAds.length <= 3 ? 'md:grid md:grid-cols-3' : ''}`}
            >
              {displayAds.map((ad: any, idx: number) => (
                <div
                  key={`${ad.id}-${idx}`}
                  className="min-w-[300px] md:min-w-[calc(33.333%-1.35rem)] bg-amber-50/30 rounded-[2.5rem] shadow-md border-2 border-amber-300 overflow-hidden group hover:shadow-xl transition-all relative select-none"
                >
                  <div className="absolute top-4 right-4 z-10 bg-amber-400 text-white px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-lg">
                    <Star size={12} className="fill-white" /> إعلان مميز
                  </div>
                  <div className="h-52 overflow-hidden pointer-events-none bg-slate-100">
                    {ad.images?.[0] ? (
                      <img src={ad.images[0]} alt={ad.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300"><Store size={48} /></div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-jisr-orange font-extrabold text-xl">{ad.price} ₺</span>
                      {ad.location && (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <MapPin size={12} /> {ad.location}
                        </div>
                      )}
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
      )}

      {/* News & Verification */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3">
              <Newspaper className="text-jisr-orange" />
              أحدث الأخبار
            </h2>
            <Link to="/news" className="text-sm font-bold text-slate-400 hover:text-jisr-orange transition-colors">المزيد</Link>
          </div>
          {news.length > 0 ? (
            <div className="space-y-8">
              {news.map((item: any, i: number) => (
                <div key={item.id || i} className="flex gap-6 group cursor-pointer">
                  <div className="w-32 h-24 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    ) : (
                      <img src={`https://picsum.photos/seed/news${i}/200/150`} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" referrerPolicy="no-referrer" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-jisr-orange uppercase tracking-widest">{item.category || 'أخبار'}</span>
                    <h3 className="font-bold text-slate-800 group-hover:text-jisr-orange transition-colors">{item.title}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <Calendar size={12} />
                      {item.created_at ? new Date(item.created_at).toLocaleDateString('ar-EG') : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-8">لا توجد أخبار حالياً</p>
          )}
        </div>

        <div className="bg-jisr-blue p-10 rounded-[3rem] text-white space-y-6 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          <ShieldCheck size={48} className="text-jisr-orange" />
          <h2 className="text-2xl font-extrabold leading-tight">وثّق حسابك الآن <br /> لتزيد من مصداقيتك</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            الحسابات الموثقة تحصل على ثقة أكبر بنسبة 80% في السوق وتظهر في مقدمة نتائج البحث.
          </p>
          <Link
            to={isAuthenticated ? '/profile' : '/auth/register'}
            className="block w-full py-4 bg-white text-jisr-blue font-extrabold rounded-2xl hover:bg-jisr-orange hover:text-white transition-all shadow-xl text-center"
          >
            {isAuthenticated ? 'ابدأ التوثيق الآن' : 'إنشاء حساب مجاناً'}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-20 pt-12 pb-8 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-right mb-8">
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800">عن جسر</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              المنصة الأولى لربط الجالية المصرية في تركيا وتوفير كافة الخدمات والمعلومات اللازمة لحياة أفضل.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800">تواصل مع المطور</h4>
            <div className="text-xs text-slate-400 space-y-1">
              <p className="font-bold text-slate-600">Ahmed Akl - CCS</p>
              <p>البريد: ahmedakl.classic@gmail.com</p>
              <p>هاتف: 01008875157</p>
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800">روابط سريعة</h4>
            <div className="flex flex-col gap-1 text-xs text-slate-400">
              <Link to="/" className="hover:text-jisr-orange">الرئيسية</Link>
              <Link to="/marketplace" className="hover:text-jisr-orange">السوق</Link>
              <Link to="/directory" className="hover:text-jisr-orange">الدليل</Link>
              <Link to="/news" className="hover:text-jisr-orange">الأخبار</Link>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-slate-400 border-t border-slate-100 pt-8">
          &copy; 2026 جسر - Jisr. تم التطوير بواسطة Ahmed Akl (CCS). جميع الحقوق محفوظة.
        </p>
      </footer>
    </div>
  );
}
