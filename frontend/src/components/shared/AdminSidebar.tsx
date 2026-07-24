import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BarChart3, Users, FileText, ShieldCheck,
  Briefcase, Newspaper, MapPin, Tag, MessageSquare,
} from 'lucide-react';
import api from '../../services/api';

export default function AdminSidebar() {
  const location = useLocation();
  const [pendingVerifications, setPendingVerifications] = useState(0);

  useEffect(() => {
    api.get<{ total: number }>('/admin/verifications?status=معلق&per_page=1')
      .then(({ data }) => {
        // الـ API يُرجع paginated response — نستخدم total
        const total = (data as any).total ?? 0;
        setPendingVerifications(total);
      })
      .catch(() => {});
  }, []);

  const navItems = [
    { icon: BarChart3,       label: 'الإحصائيات',  path: '/admin/stats',         badge: 0 },
    { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/admin',               badge: 0 },
    { icon: FileText,        label: 'الإعلانات',   path: '/admin/ads',           badge: 0 },
    { icon: ShieldCheck,     label: 'التوثيق',     path: '/admin/verifications', badge: pendingVerifications },
    { icon: Newspaper,       label: 'الأخبار',     path: '/admin/news',          badge: 0 },
    { icon: Users,           label: 'المستخدمين',  path: '/admin/users',         badge: 0 },
    { icon: MessageSquare,   label: 'السجلات',     path: '/admin/chat-logs',     badge: 0 },
    { icon: MapPin,          label: 'الأماكن',     path: '/admin/places',        badge: 0 },
    { icon: Tag,             label: 'التصنيفات',   path: '/admin/categories',    badge: 0 },
    { icon: Briefcase,       label: 'الأدوار',     path: '/admin/roles',         badge: 0 },
  ];

  const isActive = (path: string) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(path);

  return (
    <aside className="w-20 shrink-0 flex flex-col items-center gap-1 bg-white border border-slate-100 rounded-[1.5rem] shadow-sm py-4 self-start sticky top-8">
      {navItems.map(({ icon: Icon, label, path, badge }) => (
        <Link
          key={path}
          to={path}
          title={label}
          className={`relative flex flex-col items-center gap-1 w-full px-1 py-3 rounded-xl transition-all text-center ${
            isActive(path)
              ? 'bg-orange-50 text-jisr-orange'
              : 'text-slate-400 hover:bg-slate-50 hover:text-jisr-orange'
          }`}
        >
          <Icon size={20} strokeWidth={isActive(path) ? 2.5 : 1.8} />
          <span className="text-[10px] font-bold leading-tight">{label}</span>
          {badge > 0 && (
            <span className="absolute top-1 left-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1">
              {badge}
            </span>
          )}
        </Link>
      ))}
    </aside>
  );
}
