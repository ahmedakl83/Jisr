import React from 'react';
import { 
  LayoutDashboard, 
  Newspaper,
  Users, 
  MapPin, 
  ShoppingBag, 
  ShieldCheck, 
  Settings, 
  LogOut,
  Bell,
  Search,
  Upload,
  Menu,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const SidebarItem = ({ icon, label, active, onClick }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-jisr-orange text-white shadow-lg shadow-jisr-orange/20" 
        : "text-slate-400 hover:bg-slate-800 hover:text-white"
    )}
  >
    <span className={cn("transition-transform duration-200 group-hover:scale-110", active ? "text-white" : "text-slate-400 group-hover:text-white")}>
      {icon}
    </span>
    <span className="font-medium">{label}</span>
  </button>
);

export const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) => {
  return (
    <aside className="w-72 bg-jisr-blue h-screen sticky top-0 flex flex-col p-6 text-white overflow-hidden">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-jisr-orange rounded-xl flex items-center justify-center shadow-lg shadow-jisr-orange/30">
          <span className="text-2xl font-bold">ج</span>
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">جسر - Jisr</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest">Admin Portal</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        <SidebarItem 
          icon={<LayoutDashboard size={20} />} 
          label="الإحصائيات" 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
        />
        <SidebarItem 
          icon={<Newspaper size={20} />} 
          label="الأخبار والمقالات" 
          active={activeTab === 'news'} 
          onClick={() => setActiveTab('news')} 
        />
        <SidebarItem 
          icon={<Users size={20} />} 
          label="إدارة المستخدمين" 
          active={activeTab === 'users'} 
          onClick={() => setActiveTab('users')} 
        />
        <SidebarItem 
          icon={<ShieldCheck size={20} />} 
          label="طلبات التوثيق" 
          active={activeTab === 'verify'} 
          onClick={() => setActiveTab('verify')} 
        />
        <SidebarItem 
          icon={<MapPin size={20} />} 
          label="الدليل والخدمات" 
          active={activeTab === 'directory'} 
          onClick={() => setActiveTab('directory')} 
        />
        <SidebarItem 
          icon={<ShoppingBag size={20} />} 
          label="السوق والإعلانات" 
          active={activeTab === 'marketplace'} 
          onClick={() => setActiveTab('marketplace')} 
        />
        <SidebarItem 
          icon={<Settings size={20} />} 
          label="الإعدادات" 
          active={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')} 
        />
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-800">
        <button className="flex items-center gap-3 w-full p-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200">
          <LogOut size={20} />
          <span className="font-medium">تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
};

export const Header = ({ title, isAdmin = true, userStatus, showSearch = true, onUpdateUser }: { title: string, isAdmin?: boolean, userStatus: any, showSearch?: boolean, onUpdateUser?: (updatedUser: any) => void }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && userStatus.id) {
      // In a real app, we would upload to storage. Here we'll use a data URL for demo
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const response = await fetch(`/api/users/${userStatus.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...userStatus,
              avatarUrl: base64
            })
          });
          if (response.ok) {
            onUpdateUser?.({ ...userStatus, avatarUrl: base64 });
            alert('تم تحديث الصورة الشخصية بنجاح');
          } else {
            alert('فشل تحديث الصورة الشخصية');
          }
        } catch (error) {
          console.error("Failed to update avatar", error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        {showSearch && (
          <div className="relative hidden md:block">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder={isAdmin ? "بحث سريع..." : "ابحث في جسر..."} 
              className="bg-slate-50 border-none rounded-xl py-2 pr-10 pl-4 text-sm focus:ring-2 focus:ring-jisr-orange/20 w-64"
            />
          </div>
        )}
        <button className="p-2 text-slate-400 hover:text-jisr-orange hover:bg-jisr-orange/5 rounded-xl transition-colors relative">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <div className="h-8 w-[1px] bg-slate-100 mx-2"></div>
        <div className="flex items-center gap-3">
          <div className="text-left hidden sm:block">
            <p className="text-sm font-bold text-slate-800 leading-none">
              {userStatus?.isLoggedIn ? userStatus.name : "زائر"}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              {userStatus?.role === 'مدير النظام' ? "مدير النظام" : userStatus?.isVerified ? "حساب موثق" : "حساب غير موثق"}
            </p>
          </div>
          <div 
            onClick={handleAvatarClick}
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md relative cursor-pointer overflow-hidden group",
              isAdmin ? "bg-gradient-to-br from-jisr-orange to-orange-600" : "bg-jisr-blue"
            )}
          >
            {userStatus?.avatarUrl ? (
              <img src={userStatus.avatarUrl} alt={userStatus.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span>{userStatus?.name?.charAt(0) || "ز"}</span>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Upload size={14} className="text-white" />
            </div>
            {!isAdmin && userStatus?.isVerified && (
              <div className="absolute -bottom-1 -left-1 bg-white rounded-full p-0.5 shadow-sm z-10">
                <ShieldCheck size={12} className="text-emerald-500 fill-white" />
              </div>
            )}
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*"
          />
        </div>
      </div>
    </header>
  );
};
