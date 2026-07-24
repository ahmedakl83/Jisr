import React, { useState, useEffect, useRef } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { TrendingUp, Users, ShoppingCart, ShieldAlert, ArrowUpRight, ArrowDownRight, Clock, Newspaper, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface NewsItem {
  id: number;
  title: string;
  description: string;
  image: string;
  category: string;
  time: string;
}

const data = [
  { name: 'Jan', users: 400, listings: 240 },
  { name: 'Feb', users: 600, listings: 300 },
  { name: 'Mar', users: 800, listings: 450 },
  { name: 'Apr', users: 1100, listings: 600 },
  { name: 'May', users: 1400, listings: 800 },
  { name: 'Jun', users: 1900, listings: 1100 },
];

const categoryData = [
  { name: 'عقارات', value: 400, color: '#3b82f6' },
  { name: 'وظائف', value: 300, color: '#10b981' },
  { name: 'خدمات', value: 200, color: '#f59e0b' },
  { name: 'أثاث', value: 150, color: '#8b5cf6' },
];

const StatCard = ({ title, value, change, icon, trend }: any) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-2xl text-jisr-blue">
        {icon}
      </div>
      <div className={cn(
        "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg",
        trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {change}
      </div>
    </div>
    <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-extrabold text-slate-800">{value}</p>
  </div>
);

export const Dashboard = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/news').then(res => res.json()),
      fetch('/api/stats').then(res => res.json())
    ])
      .then(([newsData, statsData]) => {
        setNews(newsData);
        setStats(statsData);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch dashboard data:', err);
        setLoading(false);
      });
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Enhanced News Section */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3">
              <div className="p-2 bg-jisr-orange/10 rounded-xl">
                <Newspaper className="text-jisr-orange" size={24} />
              </div>
              أهم الأخبار والتحديثات
            </h2>
            <p className="text-sm text-slate-400 mt-1 mr-12">ابقَ على اطلاع بأحدث التطورات في المجتمع المصري بتركيا</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => scroll('right')}
              className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-jisr-orange hover:shadow-md transition-all"
            >
              <ChevronRight size={20} />
            </button>
            <button 
              onClick={() => scroll('left')}
              className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-jisr-orange hover:shadow-md transition-all"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
        </div>
        
        <div className="relative overflow-hidden rounded-[2.5rem]">
          {loading ? (
            <div className="w-full h-[350px] bg-white rounded-[2.5rem] border border-slate-100 flex items-center justify-center">
              <div className="flex flex-col items-center gap-6 w-full max-w-md px-12">
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden relative">
                  <motion.div 
                    initial={{ left: "-100%" }}
                    animate={{ left: "100%" }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 1.5, 
                      ease: "easeInOut" 
                    }}
                    className="absolute top-0 bottom-0 w-1/2 bg-jisr-orange rounded-full"
                  />
                </div>
                <p className="text-slate-400 font-bold animate-pulse">جاري تحميل الأخبار والتحديثات...</p>
              </div>
            </div>
          ) : (
            <div 
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            >
              {news.map((item, idx) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="min-w-[350px] md:min-w-[450px] bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden group hover:shadow-xl transition-all snap-center"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-4 right-4 px-3 py-1.5 bg-jisr-orange text-white rounded-xl text-[10px] font-bold shadow-lg">
                      {item.category}
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <Clock size={12} className="text-jisr-orange" />
                      {item.time}
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-800 line-clamp-2 leading-tight group-hover:text-jisr-orange transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="pt-2 flex justify-between items-center">
                      <button className="flex items-center gap-2 text-xs font-bold text-jisr-blue hover:text-jisr-orange transition-colors">
                        اقرأ المزيد
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="إجمالي المستخدمين" 
          value={stats?.totalUsers?.toLocaleString() || '0'} 
          change={stats?.userTrend || '+0%'} 
          icon={<Users size={24} />} 
          trend="up" 
        />
        <StatCard 
          title="المستخدمين النشطين" 
          value={stats?.activeUsers?.toLocaleString() || '0'} 
          change="+8.2%" 
          icon={<TrendingUp size={24} />} 
          trend="up" 
        />
        <StatCard 
          title="طلبات توثيق معلقة" 
          value={stats?.pendingVerifications?.toLocaleString() || '0'} 
          change={stats?.verificationTrend || '+0%'} 
          icon={<ShieldAlert size={24} />} 
          trend="up" 
        />
        <StatCard 
          title="إعلانات نشطة" 
          value="1,840" 
          change="+15.4%" 
          icon={<ShoppingCart size={24} />} 
          trend="up" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-800">نمو المستخدمين والإعلانات</h2>
              <p className="text-sm text-slate-400 mt-1">إحصائيات الأشهر الستة الماضية</p>
            </div>
            <select className="bg-slate-50 border-none rounded-xl text-sm font-medium px-4 py-2 focus:ring-2 focus:ring-jisr-orange/20">
              <option>آخر 6 أشهر</option>
              <option>آخر سنة</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="users" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                <Area type="monotone" dataKey="listings" stroke="#3b82f6" strokeWidth={3} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6">أخبار عاجلة وتنبيهات</h2>
          <div className="space-y-6">
            {[
              { title: 'تحديث قوانين الإقامة السياحية', time: 'منذ ساعتين', type: 'قانوني' },
              { title: 'موعد انطلاق معرض الكتاب العربي', time: 'منذ 5 ساعات', type: 'فعالية' },
              { title: 'تحذير من تقلبات الطقس في مرسين', time: 'منذ يوم', type: 'تنبيه' },
              { title: 'فرص استثمارية جديدة في بورصة', time: 'منذ يومين', type: 'استثمار' },
            ].map((news, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-bold text-jisr-orange uppercase tracking-wider">{news.type}</span>
                  <span className="text-[10px] text-slate-400">{news.time}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-700 group-hover:text-jisr-orange transition-colors">{news.title}</h3>
                <div className="mt-3 h-[1px] bg-slate-50 group-last:hidden"></div>
              </div>
            ))}
            <button className="w-full py-3 bg-slate-50 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-colors">
              إدارة كافة الأخبار
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">أحدث طلبات التوثيق</h2>
          <button className="text-jisr-orange font-bold text-sm hover:underline">عرض الكل</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-wider">
                <th className="px-8 py-4 font-semibold">المستخدم</th>
                <th className="px-8 py-4 font-semibold">نوع الحساب</th>
                <th className="px-8 py-4 font-semibold">تاريخ الطلب</th>
                <th className="px-8 py-4 font-semibold">الحالة</th>
                <th className="px-8 py-4 font-semibold">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[
                { name: 'أحمد محمد', role: 'طالب مغترب', date: '2026-02-25', status: 'معلق' },
                { name: 'شركة النيل للعقارات', role: 'مكتب عقاري', date: '2026-02-24', status: 'معلق' },
                { name: 'سارة علي', role: 'مستثمر', date: '2026-02-23', status: 'قيد المراجعة' },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-400">
                        {row.name[0]}
                      </div>
                      <span className="font-bold text-slate-700">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-500 font-medium">{row.role}</td>
                  <td className="px-8 py-5 text-sm text-slate-400 font-mono">{row.date}</td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      row.status === 'معلق' ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                    )}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-jisr-blue text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors">مراجعة</button>
                      <button className="px-4 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition-colors">قبول</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
