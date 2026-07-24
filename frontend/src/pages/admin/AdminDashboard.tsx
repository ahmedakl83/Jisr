import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, FileText, ShieldCheck, Briefcase, Newspaper, Settings, Tag, MapPin, MessageSquare } from 'lucide-react';
import api from '../../services/api';

interface Stats {
  total_users: number;
  active_users: number;
  pending_verifications: number;
  active_listings: number;
  monthly_growth_rate: number;
  listings_by_category: Record<string, number>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    api.get<{ stats: Stats }>('/admin/stats')
      .then(({ data }) => setStats(data.stats))
      .catch(() => setStats({
        total_users: 0, active_users: 0, pending_verifications: 0,
        active_listings: 0, monthly_growth_rate: 0, listings_by_category: {}
      }))
      .finally(() => setLoading(false));
  }, []);

  const menuItems = [
    { icon: Users, label: 'إدارة المستخدمين', path: '/admin/users', color: 'text-blue-600' },
    { icon: FileText, label: 'مراجعة الإعلانات', path: '/admin/ads', color: 'text-purple-600', badge: stats?.active_listings },
    { icon: ShieldCheck, label: 'طلبات التوثيق', path: '/admin/verifications', color: 'text-green-600', badge: stats?.pending_verifications },
    { icon: Briefcase, label: 'إدارة الأدوار', path: '/admin/roles', color: 'text-orange-600' },
    { icon: Newspaper, label: 'إدارة الأخبار', path: '/admin/news', color: 'text-indigo-600' },
    { icon: MapPin, label: 'إدارة الأماكن', path: '/admin/places', color: 'text-teal-600' },
    { icon: Tag, label: 'إدارة التصنيفات', path: '/admin/categories', color: 'text-pink-600' },
    { icon: MessageSquare, label: 'سجلات المحادثات', path: '/admin/chat-logs', color: 'text-cyan-600' },
  ];

  if (loading) return <div className="text-center py-12">جارٍ التحميل...</div>;
  if (!stats) return null;

  const cards = [
    { label: 'إجمالي المستخدمين', value: stats.total_users, color: 'bg-blue-50 text-blue-700', icon: Users },
    { label: 'المستخدمون النشطون', value: stats.active_users, color: 'bg-green-50 text-green-700', icon: Users },
    { label: 'طلبات التوثيق المعلقة', value: stats.pending_verifications, color: 'bg-yellow-50 text-yellow-700', icon: ShieldCheck },
    { label: 'الإعلانات النشطة', value: stats.active_listings, color: 'bg-purple-50 text-purple-700', icon: FileText },
    { label: 'نسبة النمو الشهري', value: `${stats.monthly_growth_rate}%`, color: 'bg-indigo-50 text-indigo-700', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">لوحة التحكم الإدارية</h1>
        <p className="text-slate-500">إدارة ومراقبة جميع عمليات المنصة</p>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-2xl p-5 ${c.color} shadow-sm`}>
            <div className="flex items-center justify-between mb-2">
              <c.icon size={24} className="opacity-75" />
            </div>
            <p className="text-sm opacity-75 mb-1">{c.label}</p>
            <p className="text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      {/* قائمة الإدارة السريعة */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8">
        <h2 className="text-xl font-bold text-slate-800 mb-6">الإدارة السريعة</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                location.pathname === item.path
                  ? 'border-jisr-orange bg-orange-50'
                  : 'border-slate-100 hover:border-slate-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl ${item.color} bg-opacity-10 flex items-center justify-center`}>
                <item.icon size={24} className={item.color} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-800">{item.label}</p>
                {item.badge !== undefined && item.badge > 0 && (
                  <p className="text-xs text-slate-500 mt-1">{item.badge} معلق</p>
                )}
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-sm font-bold">
                  {item.badge}
                </div>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* الإعلانات حسب التصنيف */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">الإعلانات حسب التصنيف</h2>
        {Object.keys(stats.listings_by_category).length > 0 ? (
          <div className="space-y-4">
            {Object.entries(stats.listings_by_category).map(([cat, count]) => (
              <div key={cat} className="flex items-center gap-4">
                <span className="w-32 text-sm font-medium text-slate-700">{cat}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-jisr-orange to-orange-600 h-4 rounded-full transition-all"
                    style={{ width: `${Math.min((count / Math.max(stats.active_listings, 1)) * 100, 100)}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-800 w-12 text-left">{count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-slate-400 py-8">لا توجد إعلانات حالياً</p>
        )}
      </div>
    </div>
  );
}
