import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Globe, 
  Database, 
  Smartphone,
  Save,
  User,
  Lock,
  Mail,
  MessageSquare,
  Key,
  Eye,
  EyeOff,
  History,
  Languages,
  Clock,
  Coins,
  HardDrive,
  RefreshCw,
  Upload,
  AlertTriangle,
  Info,
  Users,
  Plus,
  Trash2,
  Edit2,
  Briefcase,
  Compass,
  GraduationCap,
  Building2,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../lib/utils';

export const Settings = ({ user, onUpdateUser }: { user: any, onUpdateUser: (updatedUser: any) => void }) => {
  const [activeSection, setActiveSection] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    gender: user.gender || 'ذكر',
    birthDate: user.birthDate || ''
  });

  const [verificationData, setVerificationData] = useState({
    documentType: 'هوية شخصية',
    documentUrl: ''
  });

  const [serviceRequest, setServiceRequest] = useState({
    serviceType: 'قانوني',
    description: ''
  });

  const [regionalData, setRegionalData] = useState({
    language: user.language || 'ar',
    timezone: user.timezone || 'tr',
    currency: user.currency || 'try'
  });

  const [roles, setRoles] = useState<any[]>([]);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const [roleFormData, setRoleFormData] = useState({
    name: '',
    icon: 'Users',
    color: 'text-slate-500'
  });

  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/roles');
      if (response.ok) {
        const data = await response.json();
        setRoles(data);
      }
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // Sync profileData when user prop changes
  useEffect(() => {
    setProfileData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      gender: user.gender || 'ذكر',
      birthDate: user.birthDate || ''
    });
    setRegionalData({
      language: user.language || 'ar',
      timezone: user.timezone || 'tr',
      currency: user.currency || 'try'
    });
  }, [user.name, user.email, user.phone, user.avatarUrl, user.language, user.timezone, user.currency, user.gender, user.birthDate]);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...user,
          ...profileData
        })
      });
      if (response.ok) {
        onUpdateUser(profileData);
        alert('تم حفظ التغييرات بنجاح');
      } else {
        const errorData = await response.json();
        alert(`فشل حفظ التغييرات: ${errorData.error || 'خطأ غير معروف'}`);
      }
    } catch (error) {
      alert('فشل حفظ التغييرات');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setProfileData({ ...profileData, avatarUrl: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveRegional = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regionalData)
      });
      if (response.ok) {
        const updated = await response.json();
        onUpdateUser(updated);
        alert('تم تحديث الإعدادات الإقليمية بنجاح');
      } else {
        alert('فشل تحديث الإعدادات الإقليمية');
      }
    } catch (error) {
      alert('فشل تحديث الإعدادات الإقليمية');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveVerification = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/verifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...verificationData
        })
      });
      if (response.ok) {
        alert('تم إرسال طلب التوثيق بنجاح. سيتم مراجعته من قبل الإدارة.');
        setVerificationData({ documentType: 'هوية شخصية', documentUrl: '' });
      }
    } catch (error) {
      alert('فشل إرسال طلب التوثيق');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveServiceRequest = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...serviceRequest
        })
      });
      if (response.ok) {
        alert('تم إرسال طلب الخدمة بنجاح.');
        setServiceRequest({ serviceType: 'قانوني', description: '' });
      }
    } catch (error) {
      alert('فشل إرسال طلب الخدمة');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRole = async () => {
    setLoading(true);
    try {
      const url = editingRole ? `/api/roles/${editingRole.id}` : '/api/roles';
      const method = editingRole ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roleFormData)
      });
      if (response.ok) {
        fetchRoles();
        setShowRoleModal(false);
        setEditingRole(null);
        setRoleFormData({ name: '', icon: 'Users', color: 'text-slate-500' });
        alert(editingRole ? 'تم تحديث الدور بنجاح' : 'تم إضافة الدور بنجاح');
      }
    } catch (error) {
      alert('فشل حفظ الدور');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الدور؟')) return;
    try {
      const response = await fetch(`/api/roles/${id}`, { method: 'DELETE' });
      if (response.ok) {
        fetchRoles();
        alert('تم حذف الدور بنجاح');
      }
    } catch (error) {
      alert('فشل حذف الدور');
    }
  };

  const roleIcons: Record<string, React.ReactNode> = {
    Users: <Users size={20} />,
    GraduationCap: <GraduationCap size={20} />,
    Briefcase: <Briefcase size={20} />,
    Compass: <Compass size={20} />,
    Building2: <Building2 size={20} />,
    Languages: <Languages size={20} />,
    ShieldCheck: <ShieldCheck size={20} />
  };

  const roleColors = [
    'text-slate-500',
    'text-blue-500',
    'text-emerald-500',
    'text-amber-500',
    'text-purple-500',
    'text-indigo-500',
    'text-orange-500',
    'text-rose-500',
    'text-cyan-500'
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'verification':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
                <ShieldCheck size={24} className="text-emerald-500" />
                توثيق الحساب
              </h2>
              <div className="space-y-6">
                <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                  <p className="text-sm text-emerald-800 leading-relaxed">
                    توثيق حسابك يمنحك مصداقية أكبر في السوق ويسمح لك بالتفاعل الكامل مع المعلنين وإضافة إعلاناتك الخاصة.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">نوع الوثيقة</label>
                    <select 
                      value={verificationData.documentType}
                      onChange={(e) => setVerificationData({ ...verificationData, documentType: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="هوية شخصية">هوية شخصية (Kimlik)</option>
                      <option value="جواز سفر">جواز سفر</option>
                      <option value="إقامة">إقامة سياحية / عمل</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">رابط صورة الوثيقة</label>
                    <input 
                      type="text" 
                      value={verificationData.documentUrl}
                      onChange={(e) => setVerificationData({ ...verificationData, documentUrl: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleSaveVerification}
                    disabled={loading || user.isVerified}
                    className="px-8 py-3 bg-jisr-blue text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
                  >
                    {user.isVerified ? 'حسابك موثق بالفعل' : 'إرسال لطلب التوثيق'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'services':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
                <Briefcase size={24} className="text-jisr-orange" />
                طلب خدمة
              </h2>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">نوع الخدمة المطلوبة</label>
                  <select 
                    value={serviceRequest.serviceType}
                    onChange={(e) => setServiceRequest({ ...serviceRequest, serviceType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                  >
                    <option value="قانوني">استشارة قانونية</option>
                    <option value="ترجمة">ترجمة محلفة</option>
                    <option value="عقارات">خدمات عقارية</option>
                    <option value="تعليم">خدمات تعليمية</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">تفاصيل الطلب</label>
                  <textarea 
                    value={serviceRequest.description}
                    onChange={(e) => setServiceRequest({ ...serviceRequest, description: e.target.value })}
                    rows={5}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="اشرح الخدمة التي تحتاجها بالتفصيل..."
                  />
                </div>
                <div className="pt-4">
                  <button 
                    onClick={handleSaveServiceRequest}
                    disabled={loading}
                    className="px-8 py-3 bg-jisr-orange text-white rounded-xl font-bold hover:bg-orange-600 transition-all disabled:opacity-50"
                  >
                    إرسال الطلب
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-slate-800">إدارة أدوار المستخدمين</h2>
                <button 
                  onClick={() => {
                    setEditingRole(null);
                    setRoleFormData({ name: '', icon: 'Users', color: 'text-slate-500' });
                    setShowRoleModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-jisr-orange text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-all"
                >
                  <Plus size={18} />
                  إضافة دور جديد
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roles.map((role) => (
                  <div key={role.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className={cn("p-3 bg-white rounded-xl shadow-sm", role.color)}>
                        {roleIcons[role.icon] || <Users size={20} />}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{role.name}</h3>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">{role.icon}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          setEditingRole(role);
                          setRoleFormData({ name: role.name, icon: role.icon, color: role.color });
                          setShowRoleModal(true);
                        }}
                        className="p-2 text-slate-400 hover:text-jisr-blue hover:bg-white rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteRole(role.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-white rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {showRoleModal && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                  <h3 className="text-xl font-bold text-slate-800 mb-6">
                    {editingRole ? 'تعديل دور' : 'إضافة دور جديد'}
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">اسم الدور</label>
                      <input 
                        type="text" 
                        value={roleFormData.name}
                        onChange={(e) => setRoleFormData({ ...roleFormData, name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                        placeholder="مثال: طالب، مستثمر..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">الأيقونة</label>
                      <div className="grid grid-cols-4 gap-2">
                        {Object.keys(roleIcons).map((iconName) => (
                          <button
                            key={iconName}
                            onClick={() => setRoleFormData({ ...roleFormData, icon: iconName })}
                            className={cn(
                              "p-3 rounded-xl border transition-all flex items-center justify-center",
                              roleFormData.icon === iconName ? "bg-jisr-orange/10 border-jisr-orange text-jisr-orange" : "bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100"
                            )}
                          >
                            {roleIcons[iconName]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">اللون</label>
                      <div className="grid grid-cols-5 gap-2">
                        {roleColors.map((color) => (
                          <button
                            key={color}
                            onClick={() => setRoleFormData({ ...roleFormData, color })}
                            className={cn(
                              "w-8 h-8 rounded-full border-2 transition-all",
                              color.replace('text-', 'bg-'),
                              roleFormData.color === color ? "border-slate-800 scale-110" : "border-transparent hover:scale-105"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-4 pt-4">
                      <button 
                        onClick={handleSaveRole}
                        className="flex-1 py-3 bg-jisr-orange text-white rounded-xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                      >
                        حفظ
                      </button>
                      <button 
                        onClick={() => setShowRoleModal(false)}
                        className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'profile':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8">إعدادات الملف الشخصي</h2>
              <div className="space-y-6">
                <div className="flex items-center gap-6 pb-6 border-b border-slate-50">
                  <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center text-3xl font-bold text-slate-400 overflow-hidden relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    {profileData.avatarUrl ? (
                      <img src={profileData.avatarUrl} alt={profileData.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span>{profileData.name.charAt(0)}</span>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Upload size={24} className="text-white" />
                    </div>
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
                  <div>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-jisr-blue text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-colors mb-2"
                    >
                      تغيير الصورة
                    </button>
                    <p className="text-xs text-slate-400">يدعم JPG, PNG. الحد الأقصى 2 ميجابايت.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">الاسم الكامل</label>
                    <input 
                      type="text" 
                      value={profileData.name} 
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">البريد الإلكتروني</label>
                    <input 
                      type="email" 
                      value={profileData.email} 
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">الجنس</label>
                    <select 
                      value={profileData.gender}
                      onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="ذكر">ذكر</option>
                      <option value="أنثى">أنثى</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">تاريخ الميلاد</label>
                    <input 
                      type="date" 
                      value={profileData.birthDate}
                      onChange={(e) => setProfileData({ ...profileData, birthDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <button 
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="flex items-center gap-2 px-8 py-3 bg-jisr-orange text-white rounded-xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="animate-spin" size={20} /> : <Save size={20} />}
                    حفظ التغييرات
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
                <Lock size={20} className="text-jisr-orange" />
                تغيير كلمة المرور
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">كلمة المرور الحالية</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">كلمة المرور الجديدة</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">تأكيد كلمة المرور</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none" />
                </div>
              </div>
              <div className="pt-6">
                <button className="px-8 py-3 bg-jisr-blue text-white rounded-xl font-bold hover:bg-slate-800 transition-all">تحديث كلمة المرور</button>
              </div>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8">تفضيلات الإشعارات</h2>
              <div className="space-y-6">
                {[
                  { id: 'email', title: 'إشعارات البريد الإلكتروني', desc: 'تلقي ملخصات يومية وتنبيهات النظام عبر البريد', icon: <Mail size={20} /> },
                  { id: 'push', title: 'إشعارات المتصفح', desc: 'تلقي تنبيهات فورية عند وجود طلبات توثيق جديدة', icon: <Bell size={20} /> },
                  { id: 'sms', title: 'رسائل SMS القصيرة', desc: 'تنبيهات الأمان الهامة عبر الهاتف المحمول', icon: <Smartphone size={20} /> },
                  { id: 'chat', title: 'إشعارات الدردشة', desc: 'تنبيهات عند استلام رسائل جديدة من المستخدمين', icon: <MessageSquare size={20} /> },
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white rounded-xl text-jisr-blue shadow-sm">{item.icon}</div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-jisr-orange"></div>
                    </label>
                  </div>
                ))}
              </div>
              <div className="pt-8 border-t border-slate-50 mt-8">
                <button className="px-8 py-3 bg-jisr-orange text-white rounded-xl font-bold shadow-lg shadow-jisr-orange/20">حفظ التفضيلات</button>
              </div>
            </div>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8">الأمان والخصوصية</h2>
              <div className="space-y-8">
                <div className={cn(
                  "flex items-center justify-between p-6 rounded-3xl border",
                  user.twoFactorEnabled ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 border-slate-100"
                )}>
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-3 rounded-2xl shadow-sm",
                      user.twoFactorEnabled ? "bg-white text-emerald-600" : "bg-white text-slate-400"
                    )}><Shield size={24} /></div>
                    <div>
                      <h3 className={cn("text-md font-bold", user.twoFactorEnabled ? "text-emerald-900" : "text-slate-800")}>
                        المصادقة الثنائية (2FA)
                      </h3>
                      <p className={cn("text-sm mt-1", user.twoFactorEnabled ? "text-emerald-700" : "text-slate-500")}>
                        {user.twoFactorEnabled 
                          ? "حسابك محمي بطبقة أمان إضافية عبر تطبيق Google Authenticator" 
                          : "قم بتفعيل المصادقة الثنائية لزيادة أمان حسابك"}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={async () => {
                      try {
                        const response = await fetch(`/api/users/${user.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ twoFactorEnabled: !user.twoFactorEnabled })
                        });
                        if (response.ok) {
                          const updated = await response.json();
                          onUpdateUser(updated);
                        }
                      } catch (error) {
                        console.error("Failed to toggle 2FA", error);
                      }
                    }}
                    className={cn(
                      "px-4 py-2 text-sm font-bold rounded-xl border transition-colors",
                      user.twoFactorEnabled 
                        ? "bg-white text-emerald-600 border-emerald-200 hover:bg-emerald-100" 
                        : "bg-jisr-blue text-white border-jisr-blue hover:bg-slate-800"
                    )}
                  >
                    {user.twoFactorEnabled ? "تعطيل" : "تفعيل"}
                  </button>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <History size={20} className="text-jisr-orange" />
                    جلسات تسجيل الدخول النشطة
                  </h3>
                  <div className="space-y-3">
                    {user.lastLoginIp ? (
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-white rounded-lg text-slate-400"><Smartphone size={18} /></div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{user.lastLoginDevice || 'متصفح الويب'}</p>
                            <p className="text-xs text-slate-400">{user.lastLoginIp} • نشط الآن</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">الجلسة الحالية</span>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400 text-center py-4 italic">لا توجد بيانات جلسات متاحة</p>
                    )}
                  </div>
                  {user.lastLoginIp && (
                    <button className="text-sm font-bold text-rose-500 hover:underline mt-2">تسجيل الخروج من كافة الأجهزة الأخرى</button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      case 'language':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8">اللغة والمنطقة</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <Languages size={18} className="text-jisr-orange" />
                      لغة الواجهة
                    </label>
                    <select 
                      value={regionalData.language}
                      onChange={(e) => setRegionalData({ ...regionalData, language: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="ar">العربية (Arabic)</option>
                      <option value="tr">Türkçe (Turkish)</option>
                      <option value="en">English (English)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <Clock size={18} className="text-jisr-orange" />
                      المنطقة الزمنية
                    </label>
                    <select 
                      value={regionalData.timezone}
                      onChange={(e) => setRegionalData({ ...regionalData, timezone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="tr">(GMT+03:00) Istanbul</option>
                      <option value="eg">(GMT+02:00) Cairo</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <Coins size={18} className="text-jisr-orange" />
                      العملة الافتراضية
                    </label>
                    <select 
                      value={regionalData.currency}
                      onChange={(e) => setRegionalData({ ...regionalData, currency: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                    >
                      <option value="try">الليرة التركية (TRY)</option>
                      <option value="usd">الدولار الأمريكي (USD)</option>
                      <option value="egp">الجنيه المصري (EGP)</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="pt-8 border-t border-slate-50 mt-8">
                <button 
                  onClick={handleSaveRegional}
                  disabled={loading}
                  className="px-8 py-3 bg-jisr-orange text-white rounded-xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {loading && <RefreshCw className="animate-spin" size={18} />}
                  تطبيق الإعدادات الإقليمية
                </button>
              </div>
            </div>
          </div>
        );
      case 'system':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8">إعدادات النظام (للمديرين فقط)</h2>
              <div className="space-y-6">
                <div className="p-6 bg-rose-50 rounded-3xl border border-rose-100 flex items-start gap-4">
                  <div className="p-3 bg-white rounded-2xl text-rose-600 shadow-sm"><AlertTriangle size={24} /></div>
                  <div className="flex-1">
                    <h3 className="text-md font-bold text-rose-900">وضع الصيانة</h3>
                    <p className="text-sm text-rose-700 mt-1">عند تفعيل هذا الوضع، ستتوقف المنصة عن العمل لجميع المستخدمين باستثناء المديرين لإجراء التحديثات.</p>
                    <button className="mt-4 px-6 py-2 bg-rose-600 text-white text-sm font-bold rounded-xl hover:bg-rose-700 transition-colors">تفعيل وضع الصيانة</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                      <HardDrive size={20} className="text-jisr-blue" />
                      <h3 className="text-sm font-bold text-slate-800">النسخ الاحتياطي</h3>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">آخر نسخة احتياطية تم إنشاؤها: اليوم، 04:00 صباحاً</p>
                    <button className="w-full flex items-center justify-center gap-2 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-100 transition-all">
                      <RefreshCw size={16} />
                      إنشاء نسخة الآن
                    </button>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                      <Key size={20} className="text-jisr-blue" />
                      <h3 className="text-sm font-bold text-slate-800">مفاتيح API</h3>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">إدارة مفاتيح الربط مع خدمات الإشعارات والخدمات الخارجية.</p>
                    <button className="w-full py-2 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-100 transition-all">
                      إدارة المفاتيح
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'about':
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-8">معلومات المطور والشركة</h2>
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-32 h-32 bg-jisr-blue rounded-[2rem] flex items-center justify-center text-white text-4xl font-bold shadow-xl shrink-0">
                  CCS
                </div>
                <div className="space-y-4 flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">الاسم</p>
                      <p className="text-lg font-bold text-slate-800">Ahmed Akl</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">الشركة</p>
                      <p className="text-lg font-bold text-slate-800">CCS</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">البريد الإلكتروني</p>
                      <p className="text-lg font-bold text-slate-800">ahmedakl.classic@gmail.com</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">رقم الهاتف</p>
                      <p className="text-lg font-bold text-slate-800">01008875157</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-50">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">الموقع الجغرافي</p>
                    <a 
                      href="https://maps.app.goo.gl/j2qG5vCzPNtPb9NM8" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 text-jisr-blue rounded-xl text-sm font-bold hover:bg-slate-100 transition-all border border-slate-100"
                    >
                      <Globe size={16} />
                      عرض الموقع على خرائط جوجل
                    </a>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-jisr-blue p-8 rounded-[2rem] text-white">
              <h3 className="text-lg font-bold mb-2">رسالة من المطور</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                تم تصميم وتطوير منصة "جسر" لتكون حلقة الوصل المثالية للمصريين في تركيا. نحن نسعى دائماً لتقديم أفضل الحلول التقنية لتسهيل حياتكم اليومية. شكراً لثقتكم بنا.
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 space-y-2">
          {[
            { id: 'profile', label: 'الملف الشخصي', icon: <User size={20} /> },
            { id: 'verification', label: 'توثيق الحساب', icon: <ShieldCheck size={20} /> },
            { id: 'services', label: 'طلب خدمة', icon: <Briefcase size={20} /> },
            { id: 'notifications', label: 'الإشعارات', icon: <Bell size={20} /> },
            { id: 'security', label: 'الأمان والخصوصية', icon: <Shield size={20} /> },
            { id: 'language', label: 'اللغة والمنطقة', icon: <Globe size={20} /> },
            { id: 'roles', label: 'أدوار المستخدمين', icon: <Users size={20} /> },
            { id: 'system', label: 'إعدادات النظام', icon: <Database size={20} /> },
            { id: 'about', label: 'عن المطور', icon: <Info size={20} /> },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={cn(
                "w-full flex items-center gap-3 p-4 rounded-2xl transition-all font-bold text-sm",
                activeSection === item.id 
                  ? "bg-white shadow-sm border border-slate-100 text-jisr-orange" 
                  : "text-slate-500 hover:bg-white/50"
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </aside>

        <main className="lg:col-span-3">
          {renderSection()}
        </main>
      </div>
    </div>
  );
};
