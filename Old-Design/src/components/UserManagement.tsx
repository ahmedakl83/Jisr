import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  Mail, 
  Phone,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  Calendar as CalendarIcon,
  GraduationCap,
  Briefcase,
  Compass,
  Building2,
  Languages,
  Trash2,
  Settings
} from 'lucide-react';
import { cn } from '../lib/utils';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: 'نشط' | 'محظور' | 'قيد المراجعة';
  isVerified: boolean;
  joinDate: string;
  avatarUrl?: string;
}

export const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('الكل');
  const [statusFilter, setStatusFilter] = useState('الكل');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'طالب',
    gender: 'ذكر',
    birthDate: ''
  });

  const [editUserData, setEditUserData] = useState<User | null>(null);
  const [availableRoles, setAvailableRoles] = useState<any[]>([]);

  const roleIconMap: Record<string, React.ReactNode> = {
    'GraduationCap': <GraduationCap size={14} />,
    'Briefcase': <Briefcase size={14} />,
    'Compass': <Compass size={14} />,
    'Building2': <Building2 size={14} />,
    'Languages': <Languages size={14} />,
    'Users': <Users size={14} />,
    'ShieldCheck': <ShieldCheck size={14} />
  };

  const getRoleIcon = (roleName: string) => {
    const role = availableRoles.find(r => r.name === roleName);
    if (!role) return <Users size={14} className="text-slate-500" />;
    return React.cloneElement(roleIconMap[role.icon] as React.ReactElement, { 
      className: role.color,
      size: 14 
    });
  };

  const handleToggleStatus = async (userId: number) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const newStatus = user.status === 'نشط' ? 'محظور' : 'نشط';
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...user, status: newStatus })
      });
      if (response.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus as any } : u));
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleToggleVerification = async (userId: number) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const newVerified = !user.isVerified;
    const newStatus = user.status === 'قيد المراجعة' ? 'نشط' : user.status;
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...user, isVerified: newVerified, status: newStatus })
      });
      if (response.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, isVerified: newVerified, status: newStatus as any } : u));
      }
    } catch (error) {
      console.error('Failed to update verification:', error);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المستخدم نهائياً؟')) {
      try {
        const response = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
        if (response.ok) {
          setUsers(users.filter(u => u.id !== userId));
          setActiveMenuId(null);
        }
      } catch (error) {
        console.error('Failed to delete user:', error);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch users:', err);
        setLoading(false);
      });

    fetch('/api/roles')
      .then(res => res.json())
      .then(data => setAvailableRoles(data))
      .catch(err => console.error('Failed to fetch roles:', err));
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         user.phone.includes(searchTerm);
    const matchesRole = roleFilter === 'الكل' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'الكل' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newUserData.username,
          name: newUserData.name,
          email: newUserData.email,
          phone: newUserData.phone,
          password: newUserData.password || 'password123',
          role: newUserData.role
        })
      });
      if (!response.ok) throw new Error('فشل إضافة المستخدم');
      const newUser = await response.json();
      setUsers([newUser, ...users]);
      setShowAddModal(false);
      setNewUserData({ name: '', email: '', phone: '', role: 'طالب', gender: 'ذكر', birthDate: '' });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserData) return;

    try {
      const response = await fetch(`/api/users/${editUserData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editUserData)
      });
      if (!response.ok) throw new Error('فشل تحديث البيانات');
      setUsers(users.map(u => u.id === editUserData.id ? editUserData : u));
      setShowEditModal(false);
      setEditUserData(null);
      alert('تم تحديث بيانات المستخدم بنجاح');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-1 w-full gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث عن مستخدم بالاسم، البريد، أو الهاتف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-100 rounded-2xl py-3 pr-11 pl-4 shadow-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
            />
          </div>
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-white border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-600 shadow-sm outline-none focus:ring-2 focus:ring-jisr-orange/20"
          >
            <option value="الكل">كل الأدوار</option>
            {availableRoles.map(role => (
              <option key={role.id} value={role.name}>{role.name}</option>
            ))}
          </select>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-600 shadow-sm outline-none focus:ring-2 focus:ring-jisr-orange/20"
          >
            <option value="الكل">كل الحالات</option>
            <option value="نشط">نشط</option>
            <option value="محظور">محظور</option>
            <option value="قيد المراجعة">قيد المراجعة</option>
          </select>
          {(searchTerm || roleFilter !== 'الكل' || statusFilter !== 'الكل') && (
            <button 
              onClick={() => {
                setSearchTerm('');
                setRoleFilter('الكل');
                setStatusFilter('الكل');
              }}
              className="text-xs font-bold text-jisr-orange hover:underline px-2"
            >
              مسح
            </button>
          )}
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-jisr-blue text-white rounded-2xl font-bold shadow-lg shadow-jisr-blue/20 hover:bg-slate-800 transition-all"
        >
          <UserPlus size={20} />
          إضافة مستخدم
        </button>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-jisr-blue/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-jisr-orange rounded-xl flex items-center justify-center text-white">
                  <UserPlus size={20} />
                </div>
                <h3 className="font-extrabold text-slate-800">إضافة مستخدم جديد</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-8 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">الاسم الكامل</label>
                  <input 
                    required 
                    type="text" 
                    value={newUserData.name}
                    onChange={(e) => setNewUserData({...newUserData, name: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="مثال: أحمد محمد علي" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">اسم المستخدم</label>
                  <input 
                    required 
                    type="text" 
                    value={newUserData.username}
                    onChange={(e) => setNewUserData({...newUserData, username: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="ahmed_123" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">البريد الإلكتروني</label>
                  <input 
                    required 
                    type="email" 
                    value={newUserData.email}
                    onChange={(e) => setNewUserData({...newUserData, email: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="email@example.com" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">رقم الهاتف</label>
                  <input 
                    required 
                    type="tel" 
                    value={newUserData.phone}
                    onChange={(e) => setNewUserData({...newUserData, phone: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                    placeholder="+90 5xx xxx xxxx" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">كلمة المرور</label>
                <input 
                  required 
                  type="password" 
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({...newUserData, password: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                  placeholder="••••••••" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">النوع</label>
                  <select 
                    value={newUserData.gender}
                    onChange={(e) => setNewUserData({...newUserData, gender: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                  >
                    <option value="ذكر">ذكر</option>
                    <option value="أنثى">أنثى</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">تاريخ الميلاد (اختياري)</label>
                  <input 
                    type="date" 
                    value={newUserData.birthDate}
                    onChange={(e) => setNewUserData({...newUserData, birthDate: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                  />
                </div>
              </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">الدور</label>
                  <select 
                    value={newUserData.role}
                    onChange={(e) => setNewUserData({...newUserData, role: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none"
                  >
                    {availableRoles.map(role => (
                      <option key={role.id} value={role.name}>{role.name}</option>
                    ))}
                  </select>
                </div>
              <div className="pt-4">
                <button 
                  disabled={isVerifying}
                  type="submit"
                  className="w-full py-4 bg-jisr-blue text-white font-extrabold rounded-2xl hover:bg-slate-800 transition-all shadow-xl flex items-center justify-center gap-3"
                >
                  {isVerifying ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>إرسال طلب التأكيد والإضافة</span>
                      <CheckCircle2 size={20} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Profile Modal */}
      {showViewModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-jisr-blue/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-jisr-orange rounded-2xl flex items-center justify-center text-white text-xl font-bold overflow-hidden">
                  {selectedUser.avatarUrl ? (
                    <img src={selectedUser.avatarUrl} alt={selectedUser.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    selectedUser.name[0]
                  )}
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800">{selectedUser.name}</h3>
                  <p className="text-xs text-slate-400">ملف المستخدم الشخصي</p>
                </div>
              </div>
              <button onClick={() => setShowViewModal(false)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">البريد الإلكتروني</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Mail size={14} className="text-jisr-orange" />
                    {selectedUser.email}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">رقم الهاتف</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Phone size={14} className="text-jisr-orange" />
                    {selectedUser.phone}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">الدور</p>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    {getRoleIcon(selectedUser.role)}
                    {selectedUser.role}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">تاريخ الانضمام</p>
                  <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <CalendarIcon size={14} className="text-jisr-orange" />
                    {selectedUser.joinDate}
                  </p>
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">حالة الحساب</p>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit",
                    selectedUser.status === 'نشط' ? "bg-emerald-50 text-emerald-600" : 
                    selectedUser.status === 'محظور' ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"
                  )}>
                    {selectedUser.status === 'نشط' ? <CheckCircle2 size={12} /> : 
                     selectedUser.status === 'محظور' ? <XCircle size={12} /> : <Clock size={12} />}
                    {selectedUser.status}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">التوثيق</p>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit",
                    selectedUser.isVerified ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                  )}>
                    <ShieldCheck size={12} />
                    {selectedUser.isVerified ? 'موثق' : 'غير موثق'}
                  </span>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => {
                    setEditUserData(selectedUser);
                    setShowEditModal(true);
                    setShowViewModal(false);
                  }}
                  className="flex-1 py-3 bg-jisr-blue text-white font-bold rounded-xl hover:bg-slate-800 transition-all"
                >
                  تعديل البيانات
                </button>
                <button 
                  onClick={() => setShowViewModal(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && editUserData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-jisr-blue/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-jisr-blue rounded-xl flex items-center justify-center text-white overflow-hidden">
                  {editUserData.avatarUrl ? (
                    <img src={editUserData.avatarUrl} alt={editUserData.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <Settings size={20} />
                  )}
                </div>
                <h3 className="font-extrabold text-slate-800">تعديل بيانات المستخدم</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateUser} className="p-8 space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">الاسم الكامل</label>
                <input 
                  required 
                  type="text" 
                  value={editUserData.name}
                  onChange={(e) => setEditUserData({...editUserData, name: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">البريد الإلكتروني</label>
                  <input 
                    required 
                    type="email" 
                    value={editUserData.email}
                    onChange={(e) => setEditUserData({...editUserData, email: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 mr-2">رقم الهاتف</label>
                  <input 
                    required 
                    type="tel" 
                    value={editUserData.phone}
                    onChange={(e) => setEditUserData({...editUserData, phone: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">الدور</label>
                <select 
                  value={editUserData.role}
                  onChange={(e) => setEditUserData({...editUserData, role: e.target.value as any})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                >
                  {availableRoles.map(role => (
                    <option key={role.id} value={role.name}>{role.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 mr-2">الحالة</label>
                <select 
                  value={editUserData.status}
                  onChange={(e) => setEditUserData({...editUserData, status: e.target.value as any})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                >
                  <option value="نشط">نشط</option>
                  <option value="محظور">محظور</option>
                  <option value="قيد المراجعة">قيد المراجعة</option>
                </select>
              </div>
              <div className="pt-4">
                <button 
                  type="submit"
                  className="w-full py-4 bg-jisr-orange text-white font-extrabold rounded-2xl hover:bg-orange-600 transition-all shadow-xl"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="px-8 py-5 font-semibold">المستخدم</th>
                <th className="px-8 py-5 font-semibold">الدور</th>
                <th className="px-8 py-5 font-semibold">الحالة</th>
                <th className="px-8 py-5 font-semibold">تاريخ الانضمام</th>
                <th className="px-8 py-5 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-8 py-6">
                      <div className="h-10 bg-slate-50 rounded-xl w-full"></div>
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-bold text-slate-400 text-lg overflow-hidden">
                            {user.avatarUrl ? (
                              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              user.name[0]
                            )}
                          </div>
                          {user.isVerified && (
                            <div className="absolute -bottom-1 -left-1 bg-white rounded-full p-0.5">
                              <CheckCircle2 size={16} className="text-emerald-500 fill-white" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-800">{user.name}</p>
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 rounded-md border border-slate-100" title={user.role}>
                              {getRoleIcon(user.role)}
                              <span className="text-[10px] font-bold text-slate-500">{user.role}</span>
                            </div>
                            <div className={cn(
                              "w-2 h-2 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]",
                              user.status === 'نشط' ? "bg-emerald-500 shadow-emerald-500/20" : 
                              user.status === 'محظور' ? "bg-rose-500 shadow-rose-500/20" : "bg-amber-500 shadow-amber-500/20"
                            )} />
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <Mail size={10} />
                              {user.email}
                            </span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <Phone size={10} />
                              {user.phone}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit",
                        user.status === 'نشط' ? "bg-emerald-50 text-emerald-600" : 
                        user.status === 'محظور' ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"
                      )}>
                        {user.status === 'نشط' ? <CheckCircle2 size={12} /> : 
                         user.status === 'محظور' ? <XCircle size={12} /> : <Clock size={12} />}
                        {user.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm text-slate-400 font-mono">
                      {user.joinDate}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleToggleVerification(user.id)}
                          className={cn(
                            "p-2 rounded-xl transition-colors",
                            user.isVerified ? "text-emerald-500 bg-emerald-50" : "text-slate-400 hover:text-jisr-blue hover:bg-slate-50"
                          )}
                          title={user.isVerified ? "إلغاء التوثيق" : "توثيق الحساب"}
                        >
                          <ShieldCheck size={18} />
                        </button>
                        <button 
                          onClick={() => handleToggleStatus(user.id)}
                          className={cn(
                            "p-2 rounded-xl transition-colors",
                            user.status === 'محظور' ? "text-rose-500 bg-rose-50" : "text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                          )}
                          title={user.status === 'محظور' ? "إلغاء الحظر" : "حظر المستخدم"}
                        >
                          <ShieldAlert size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          title="حذف المستخدم"
                        >
                          <Trash2 size={18} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === user.id ? null : user.id);
                          }}
                          className={cn(
                            "p-2 rounded-xl transition-colors relative",
                            activeMenuId === user.id ? "bg-slate-100 text-slate-800" : "text-slate-400 hover:text-slate-800 hover:bg-slate-50"
                          )}
                        >
                          <MoreVertical size={18} />
                          
                          {activeMenuId === user.id && (
                            <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 py-2 animate-in fade-in zoom-in-95 duration-200">
                              <button 
                                onClick={() => {
                                  setSelectedUser(user);
                                  setShowViewModal(true);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-4 py-2 text-right text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                              >
                                عرض الملف الشخصي
                              </button>
                              <button 
                                onClick={() => {
                                  setEditUserData(user);
                                  setShowEditModal(true);
                                  setActiveMenuId(null);
                                }}
                                className="w-full px-4 py-2 text-right text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                              >
                                تعديل البيانات
                              </button>
                              <div className="h-[1px] bg-slate-50 my-1" />
                              <button 
                                onClick={() => handleToggleStatus(user.id)}
                                className="w-full px-4 py-2 text-right text-sm font-bold text-rose-500 hover:bg-rose-50 transition-colors"
                              >
                                {user.status === 'محظور' ? 'إلغاء الحظر' : 'حظر المستخدم'}
                              </button>
                              <button 
                                onClick={() => handleDeleteUser(user.id)}
                                className="w-full px-4 py-2 text-right text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                حذف نهائي
                              </button>
                            </div>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-400">
                    <Users size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-lg font-bold">لا يوجد مستخدمين يطابقون البحث</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
