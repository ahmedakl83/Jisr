import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth.service';
import logo from '../../assets/logo.png';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { adminViewMode, toggleAdminViewMode } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try { await authService.logout(); } catch {}
    logout();
    navigate('/auth/login');
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className="flex items-center gap-8 mb-8 bg-white px-8 py-4 rounded-[1.5rem] shadow-sm border border-slate-100">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 shrink-0">
        <img src={logo} alt="جسر" className="w-10 h-10 object-contain" />
        <span className="font-extrabold text-jisr-blue text-lg">جسر</span>
      </Link>

      {/* Nav Links — تُخفى فقط إذا كان المدير في وضع الإدارة */}
      {!(isAdmin && adminViewMode) && (
        <div className="flex items-center gap-6 text-sm font-bold text-slate-500">
          <Link to="/"
            className={`transition-colors hover:text-jisr-orange ${isActive('/') && location.pathname === '/' ? 'text-jisr-orange' : ''}`}>
            الرئيسية
          </Link>
          <Link to="/marketplace"
            className={`transition-colors hover:text-jisr-orange ${isActive('/marketplace') ? 'text-jisr-orange' : ''}`}>
            السوق
          </Link>
          <Link to="/directory"
            className={`transition-colors hover:text-jisr-orange ${isActive('/directory') ? 'text-jisr-orange' : ''}`}>
            الدليل
          </Link>
          <Link to="/news"
            className={`transition-colors hover:text-jisr-orange ${isActive('/news') ? 'text-jisr-orange' : ''}`}>
            الأخبار
          </Link>
        </div>
      )}

      {/* Right Side */}
      <div className="mr-auto flex items-center gap-4">
        {isAuthenticated ? (
          <>
            {/* Admin View Toggle */}
            {isAdmin && (
              <button
                onClick={toggleAdminViewMode}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  adminViewMode
                    ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
                title={adminViewMode ? 'التبديل إلى وضع المستخدم' : 'التبديل إلى وضع الإدارة'}
              >
                {adminViewMode ? (
                  <>
                    <EyeOff size={16} />
                    <span>وضع الإدارة</span>
                  </>
                ) : (
                  <>
                    <Eye size={16} />
                    <span>وضع المستخدم</span>
                  </>
                )}
              </button>
            )}

            {/* Notification Bell */}
            <button className="p-2 text-slate-400 hover:text-jisr-orange hover:bg-orange-50 rounded-xl transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>

            <div className="h-8 w-px bg-slate-100"></div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-bold text-slate-800 leading-none">{user?.name}</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {user?.role?.name === 'مدير النظام' ? 'مدير النظام' : user?.is_verified ? 'حساب موثق' : 'حساب غير موثق'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md bg-gradient-to-br from-jisr-orange to-orange-600 relative">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <span>{user?.name?.charAt(0) ?? 'م'}</span>
                  )}
                  {user?.is_verified && (
                    <div className="absolute -bottom-1 -left-1 bg-white rounded-full p-0.5 shadow-sm">
                      <ShieldCheck size={12} className="text-emerald-500" />
                    </div>
                  )}
                </div>
              </button>

              {menuOpen && (
                <div
                  className="absolute left-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100 mb-1">
                    <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                    <p className="text-xs text-slate-400">{user?.role?.name}</p>
                  </div>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-jisr-orange transition-colors"
                    >
                      لوحة التحكم
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-right px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/auth/login"
              className="px-6 py-2 bg-jisr-blue text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-sm"
            >
              تسجيل الدخول
            </Link>
            <Link
              to="/auth/register"
              className="px-6 py-2 bg-jisr-orange text-white rounded-xl text-xs font-bold hover:bg-orange-600 transition-all shadow-sm shadow-orange-200"
            >
              إنشاء حساب
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
