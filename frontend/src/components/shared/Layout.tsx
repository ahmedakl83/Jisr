import Navbar from './Navbar';
import AdminSidebar from './AdminSidebar';
import { useAuthStore } from '../../store/authStore';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { adminViewMode, user } = useAuthStore();
  const isAdmin = user?.role?.name === 'مدير النظام';
  const showSidebar = isAdmin && adminViewMode;

  return (
    <div className="flex min-h-screen bg-slate-50" dir="rtl">
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-8 py-8 w-full">
        <Navbar />
        {showSidebar ? (
          <div className="flex gap-4 items-start">
            <AdminSidebar />
            <div className="flex-1 min-w-0">{children}</div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
