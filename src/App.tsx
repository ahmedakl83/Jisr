import React, { useState } from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { cn } from './lib/utils';
import { Sidebar, Header } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Directory } from './components/Directory';
import { Marketplace } from './components/Marketplace';
import { NewsManagement } from './components/NewsManagement';
import { UserManagement } from './components/UserManagement';
import { VerificationRequests } from './components/VerificationRequests';
import { AdApproval } from './components/AdApproval';
import { Settings } from './components/Settings';

import { UserHome } from './components/UserHome';
import { initialPlaces, listings as initialListings } from './data';

import { VerificationFlow } from './components/VerificationFlow';
import { ChatWindow } from './components/ChatWindow';
import { AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [directoryCategory, setDirectoryCategory] = useState('الكل');
  const [places, setPlaces] = useState(initialPlaces);
  const [marketplaceListings, setMarketplaceListings] = useState(initialListings);
  const [viewMode, setViewMode] = useState<'admin' | 'user'>('user');
  const [user, setUser] = useState({
    isLoggedIn: false,
    isVerified: false,
    name: 'زائر',
    role: 'guest',
    avatarUrl: '',
    email: '',
    phone: '',
    id: null,
    twoFactorEnabled: false,
    lastLoginIp: '',
    lastLoginDevice: '',
    language: 'ar',
    timezone: 'tr',
    currency: 'try'
  });
  const [showAuthFlow, setShowAuthFlow] = useState(false);
  const [authInitialStep, setAuthInitialStep] = useState<'register' | 'login' | 'verify'>('register');
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [activeChatRecipient, setActiveChatRecipient] = useState<{id: number, name: string} | null>(null);

  const handleRequireAuth = (action: () => void) => {
    if (user.isLoggedIn && user.isVerified) {
      action();
    } else {
      setPendingAction(() => action);
      setAuthInitialStep('register');
      setShowAuthFlow(true);
    }
  };

  const handleAuthComplete = (loggedInUser?: any) => {
    if (loggedInUser) {
      setUser({ 
        isLoggedIn: true, 
        isVerified: !!loggedInUser.isVerified, 
        name: loggedInUser.name,
        role: loggedInUser.role,
        avatarUrl: loggedInUser.avatarUrl || '',
        email: loggedInUser.email || '',
        phone: loggedInUser.phone || '',
        id: loggedInUser.id,
        twoFactorEnabled: !!loggedInUser.twoFactorEnabled,
        lastLoginIp: loggedInUser.lastLoginIp || '',
        lastLoginDevice: loggedInUser.lastLoginDevice || '',
        language: loggedInUser.language || 'ar',
        timezone: loggedInUser.timezone || 'tr',
        currency: loggedInUser.currency || 'try'
      });
      
      // Automatic redirect for admin
      if (loggedInUser.role === 'مدير النظام') {
        setViewMode('admin');
        setActiveTab('dashboard');
      }
    } else {
      // Fallback for cases where user object isn't passed
      setUser({ isLoggedIn: true, isVerified: true, name: 'أحمد كمال' });
    }
    
    setShowAuthFlow(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleOpenChat = (recipient: {id: number, name: string}) => {
    handleRequireAuth(() => {
      setActiveChatRecipient(recipient);
    });
  };

  const handleNavigate = (tab: string, params?: any) => {
    setActiveTab(tab);
    if (tab === 'directory' && params?.category) {
      setDirectoryCategory(params.category);
    } else if (tab === 'directory') {
      setDirectoryCategory('الكل');
    }
  };

  const renderContent = () => {
    if (viewMode === 'user') {
      switch (activeTab) {
        case 'home':
          return <UserHome user={user} onNavigate={handleNavigate} onRequireAuth={handleRequireAuth} onOpenChat={handleOpenChat} listings={marketplaceListings} places={places} />;
        case 'marketplace':
          return <Marketplace onRequireAuth={handleRequireAuth} onOpenChat={handleOpenChat} listings={marketplaceListings} setListings={setMarketplaceListings} viewMode={viewMode} />;
        case 'directory':
          return <Directory onRequireAuth={handleRequireAuth} userStatus={user} initialCategory={directoryCategory} places={places} setPlaces={setPlaces} />;
        default:
          return <UserHome user={user} onNavigate={handleNavigate} onRequireAuth={handleRequireAuth} onOpenChat={handleOpenChat} listings={marketplaceListings} places={places} />;
      }
    }

    switch (activeTab) {
      case 'dashboard':
      case 'home': // Fallback for admin
        return <Dashboard />;
      case 'news':
        return <NewsManagement />;
      case 'directory':
        return <Directory userStatus={{ isLoggedIn: true, isVerified: true }} initialCategory={directoryCategory} places={places} setPlaces={setPlaces} />;
      case 'marketplace':
        return <AdApproval />;
      case 'users':
        return <UserManagement />;
      case 'verify':
        return <VerificationRequests />;
      case 'settings':
        return <Settings user={user} onUpdateUser={(updatedUser) => setUser({ ...user, ...updatedUser })} />;
      default:
        return <Dashboard />;
    }
  };

  const getTitle = () => {
    if (viewMode === 'user') {
      switch (activeTab) {
        case 'home': return 'أهلاً بك في جسر - Jisr';
        case 'marketplace': return 'سوق المصريين في تركيا';
        case 'directory': return 'دليل الخدمات والأماكن';
        default: return 'جسر - Jisr';
      }
    }
    
    switch (activeTab) {
      case 'dashboard': return 'نظرة عامة على المنصة';
      case 'news': return 'إدارة الأخبار والمقالات';
      case 'directory': return 'دليل الخدمات والأماكن';
      case 'marketplace': return 'سوق المصريين في تركيا';
      case 'users': return 'إدارة قاعدة بيانات المستخدمين';
      case 'verify': return 'طلبات توثيق الهوية';
      case 'settings': return 'إعدادات النظام';
      default: return 'جسر - Jisr';
    }
  };

  const handleSwitchMode = (mode: 'admin' | 'user') => {
    setViewMode(mode);
    setActiveTab(mode === 'admin' ? 'dashboard' : 'home');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans" dir="rtl">
      {showAuthFlow && (
        <VerificationFlow 
          initialStep={user.isLoggedIn ? 'verify' : authInitialStep}
          onComplete={handleAuthComplete}
          onCancel={() => setShowAuthFlow(false)}
        />
      )}

      {viewMode === 'admin' && (
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      )}
      
      <main className={cn("flex-1 p-8 overflow-y-auto", viewMode === 'user' && "max-w-7xl mx-auto px-4 md:px-8")}>
        {viewMode === 'user' && (
          <nav className="flex items-center gap-8 mb-8 bg-white px-8 py-4 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNavigate('home')}>
              <div className="w-8 h-8 bg-jisr-orange rounded-lg flex items-center justify-center text-white font-bold">ج</div>
              <span className="font-extrabold text-jisr-blue">جسر</span>
            </div>
            <div className="flex items-center gap-6 text-sm font-bold text-slate-500">
              <button 
                onClick={() => handleNavigate('home')}
                className={cn("transition-colors", activeTab === 'home' ? "text-jisr-orange" : "hover:text-jisr-orange")}
              >
                الرئيسية
              </button>
              <button 
                onClick={() => handleNavigate('marketplace')}
                className={cn("transition-colors", activeTab === 'marketplace' ? "text-jisr-orange" : "hover:text-jisr-orange")}
              >
                السوق
              </button>
              <button 
                onClick={() => handleNavigate('directory')}
                className={cn("transition-colors", activeTab === 'directory' ? "text-jisr-orange" : "hover:text-jisr-orange")}
              >
                الدليل
              </button>
            </div>
            <div className="mr-auto flex items-center gap-4">
              {!user.isLoggedIn && (
                <button 
                  onClick={() => {
                    setAuthInitialStep('login');
                    setShowAuthFlow(true);
                  }}
                  className="px-6 py-2 bg-jisr-blue text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all"
                >
                  تسجيل الدخول
                </button>
              )}
            </div>
          </nav>
        )}

        <div className="flex justify-between items-center mb-8">
          <Header 
            title={getTitle()} 
            isAdmin={viewMode === 'admin'} 
            userStatus={user} 
            showSearch={activeTab !== 'marketplace'}
            onUpdateUser={(updatedUser) => setUser({ ...user, ...updatedUser })}
          />
          
          {viewMode === 'admin' && (
            <button 
              onClick={() => handleSwitchMode('user')}
              className="px-6 py-2 rounded-xl font-bold text-sm transition-all shadow-lg flex items-center gap-2 bg-emerald-500 text-white hover:bg-emerald-600"
            >
              <span>عرض واجهة المستخدم</span>
              <ArrowRight size={18} className="rotate-180" />
            </button>
          )}
        </div>
        
        <div className="w-full">
          {renderContent()}
        </div>

        <AnimatePresence>
          {activeChatRecipient && (
            <ChatWindow 
              recipient={activeChatRecipient}
              currentUser={user}
              onClose={() => setActiveChatRecipient(null)}
            />
          )}
        </AnimatePresence>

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
                <button onClick={() => handleNavigate('home')} className="hover:text-jisr-orange text-right">الرئيسية</button>
                <button onClick={() => handleNavigate('marketplace')} className="hover:text-jisr-orange text-right">السوق</button>
                <button onClick={() => handleNavigate('directory')} className="hover:text-jisr-orange text-right">الدليل</button>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 border-t border-slate-100 pt-8">
            &copy; 2026 جسر - Jisr. تم التطوير بواسطة Ahmed Akl (CCS). جميع الحقوق محفوظة.
          </p>
        </footer>
      </main>
    </div>
  );
}
