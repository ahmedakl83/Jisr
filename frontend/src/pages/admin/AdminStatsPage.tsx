import { useEffect, useState } from 'react';
import { Users, FileText, ShieldCheck, TrendingUp, BarChart3 } from 'lucide-react';
import api from '../../services/api';

interface Stats {
  total_users: number;
  active_users: number;
  pending_verifications: number;
  active_listings: number;
  monthly_growth_rate: number;
  listings_by_category: Record<string, number>;
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ stats: Stats }>('/admin/stats')
      .then(({ data }) => setStats(data.stats))
      .catch(() => setStats({
        total_users: 0, active_users: 0, pending_verifications: 0,
        active_listings: 0, monthly_growth_rate: 0, listings_by_category: {},
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-16 text-slate-400">جارٍ التحميل...</div>;
  if (!stats) return null;

  const cards = [
    { label: 'إجمالي المستخدمين',       value: stats.total_users,           icon: Users,      color: 'bg-blue-50 text-blue-700' },
    { label: 'المستخدمون النشطون',       value: stats.active_users,          icon: Users,      color: 'bg-green-50 text-green-700' },
    { label: 'طلبات التوثيق المعلقة',   value: stats.pending_verifications, icon: ShieldCheck, color: 'bg-yellow-50 text-yellow-700' },
    { label: 'الإعلانات النشطة',         value: stats.active_listings,       icon: FileText,   color: 'bg-purple-50 text-purple-700' },
    { label: 'نسبة النمو الشهري',        value: `${stats.monthly_growth_rate}%`, icon: TrendingUp, color: 'bg-indigo-50 text-indigo-700' },
  ];

  return (
    <div className="py-2">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 size={24} className="text-jisr-orange" />
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إحصائيات الموقع</h1>
          <p className="text-slate-500 text-sm">نظرة شاملة على أداء المنصة</p>
        </div>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-2xl p-5 ${c.color} shadow-sm`}>
            <c.icon size={24} className="opacity-70 mb-3" />
            <p className="text-sm opacity-75 mb-1">{c.label}</p>
            <p className="text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      {/* الإعلانات حسب التصنيف */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-5">الإعلانات حسب التصنيف</h2>
        {Object.keys(stats.listings_by_category).length > 0 ? (
          <div className="space-y-4">
            {Object.entries(stats.listings_by_category).map(([cat, count]) => (
              <div key={cat} className="flex items-center gap-4">
                <span className="w-32 text-sm font-medium text-slate-700 shrink-0">{cat}</span>
                <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-jisr-orange to-orange-600 h-3 rounded-full transition-all"
                    style={{ width: `${Math.min((count / Math.max(stats.active_listings, 1)) * 100, 100)}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-800 w-10 text-left shrink-0">{count}</span>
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
