import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, X } from 'lucide-react';
import api from '../../services/api';
import type { User, Role, PaginatedResponse } from '../../types';

// ─── Modal: إضافة مستخدم ──────────────────────────────────────────────────
interface AddUserForm {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role_id: string;
}

interface AddUserModalProps {
  roles: Role[];
  onClose: () => void;
  onSuccess: () => void;
}

function AddUserModal({ roles, onClose, onSuccess }: AddUserModalProps) {
  const [form, setForm] = useState<AddUserForm>({
    name: '', email: '', password: '', password_confirmation: '', role_id: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/admin/users', { ...form, role_id: Number(form.role_id) });
      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err.response?.data?.message
        || Object.values(err.response?.data?.errors || {}).flat().join(' ')
        || 'حدث خطأ أثناء إنشاء المستخدم';
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-bold">إضافة مستخدم جديد</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">تأكيد كلمة المرور</label>
            <input
              type="password"
              value={form.password_confirmation}
              onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الدور</label>
            <select
              value={form.role_id}
              onChange={(e) => setForm({ ...form, role_id: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
            >
              <option value="">اختر الدور</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'جارٍ الحفظ...' : 'حفظ'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal: إعادة كلمة المرور ─────────────────────────────────────────────
interface ResetPasswordModalProps {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
}

function ResetPasswordModal({ user, onClose, onSuccess }: ResetPasswordModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post(`/admin/users/${user.id}/reset-password`, { password });
      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err.response?.data?.message
        || Object.values(err.response?.data?.errors || {}).flat().join(' ')
        || 'حدث خطأ أثناء إعادة تعيين كلمة المرور';
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-bold">إعادة تعيين كلمة المرور</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <p className="text-sm text-gray-600">
            إعادة تعيين كلمة مرور المستخدم: <span className="font-medium">{user.name}</span>
          </p>
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الجديدة</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8 أحرف على الأقل"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
              minLength={8}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-orange-700 disabled:opacity-50"
            >
              {loading ? 'جارٍ التحديث...' : 'تأكيد'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── الصفحة الرئيسية ──────────────────────────────────────────────────────
export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState<User | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchRoles = async () => {
    try {
      const { data } = await api.get<{ roles: Role[] }>('/admin/roles');
      setRoles(data.roles);
    } catch {
      // silent
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<PaginatedResponse<User>>('/admin/users', {
        params: {
          search: search || undefined,
          status: status || undefined,
          role: roleFilter || undefined,
          page,
        },
      });
      setUsers(data.data);
      setLastPage(data.last_page);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRoles(); }, []);
  useEffect(() => { fetchUsers(); }, [page, status, roleFilter]);

  const banUser = async (id: number) => {
    if (!confirm('هل تريد حظر هذا المستخدم؟')) return;
    try {
      await api.post(`/admin/users/${id}/ban`);
      showToast('تم حظر المستخدم بنجاح');
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const suspendUser = async (id: number) => {
    if (!confirm('هل تريد تعليق هذا المستخدم مؤقتاً؟')) return;
    try {
      await api.post(`/admin/users/${id}/suspend`);
      showToast('تم تعليق المستخدم مؤقتاً');
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const notifyVerification = async (id: number) => {
    try {
      await api.post(`/admin/users/${id}/notify-verification`);
      showToast('تم إرسال طلب التوثيق بنجاح');
    } catch (err: any) {
      alert(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('هل تريد حذف هذا المستخدم نهائياً؟')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      showToast('تم حذف المستخدم');
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const statusBadge = (s: string) => {
    const colors: Record<string, string> = {
      'نشط': 'bg-green-100 text-green-700',
      'محظور': 'bg-red-100 text-red-700',
      'قيد المراجعة': 'bg-yellow-100 text-yellow-700',
    };
    return <span className={`text-xs px-2 py-1 rounded-full ${colors[s] || 'bg-gray-100'}`}>{s}</span>;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-5 py-2 rounded-full shadow-lg z-50 text-sm">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="text-gray-600 hover:text-gray-900">
            <ArrowRight className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">إدارة المستخدمين</h1>
        </div>
        {/* 9.1 — زر إضافة مستخدم */}
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          إضافة مستخدم
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); fetchUsers(); } }}
          placeholder="بحث بالاسم أو البريد..."
          className="border rounded-lg px-3 py-2 flex-1 min-w-[180px] text-sm"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">كل الحالات</option>
          <option value="نشط">نشط</option>
          <option value="محظور">محظور</option>
          <option value="قيد المراجعة">قيد المراجعة</option>
        </select>
        {/* 9.5 — فلتر الدور */}
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">كل الأدوار</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>{r.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 text-right">المستخدم</th>
              <th className="px-4 py-3 text-right">الدور</th>
              <th className="px-4 py-3 text-right">الحالة</th>
              <th className="px-4 py-3 text-right">موثق</th>
              <th className="px-4 py-3 text-right">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">جارٍ التحميل...</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">لا يوجد مستخدمون</td>
              </tr>
            ) : users.map((u) => (
              <tr key={u.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-gray-400 text-xs">{u.email}</p>
                </td>
                <td className="px-4 py-3">{u.role?.name || '—'}</td>
                <td className="px-4 py-3">{statusBadge(u.status)}</td>
                <td className="px-4 py-3">{u.is_verified ? '✅' : '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {/* 9.2 — تعليق مؤقت */}
                    {u.status === 'نشط' && (
                      <button
                        onClick={() => suspendUser(u.id)}
                        className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-200"
                      >
                        تعليق مؤقت
                      </button>
                    )}
                    {/* حظر دائم */}
                    {u.status !== 'محظور' && (
                      <button
                        onClick={() => banUser(u.id)}
                        className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded hover:bg-orange-200"
                      >
                        حظر
                      </button>
                    )}
                    {/* 9.3 — إعادة كلمة المرور */}
                    <button
                      onClick={() => setResetPasswordUser(u)}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                    >
                      إعادة كلمة المرور
                    </button>
                    {/* 9.4 — طلب التوثيق للمستخدمين غير الموثقين */}
                    {!u.is_verified && (
                      <button
                        onClick={() => notifyVerification(u.id)}
                        className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                      >
                        طلب التوثيق
                      </button>
                    )}
                    {/* حذف */}
                    <button
                      onClick={() => deleteUser(u.id)}
                      className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {lastPage > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 border rounded disabled:opacity-40"
          >
            السابق
          </button>
          <span className="px-3 py-1">{page} / {lastPage}</span>
          <button
            disabled={page === lastPage}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 border rounded disabled:opacity-40"
          >
            التالي
          </button>
        </div>
      )}

      {/* 9.1 — Modal إضافة مستخدم */}
      {showAddModal && (
        <AddUserModal
          roles={roles}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => { showToast('تم إنشاء المستخدم بنجاح'); fetchUsers(); }}
        />
      )}

      {/* 9.3 — Modal إعادة كلمة المرور */}
      {resetPasswordUser && (
        <ResetPasswordModal
          user={resetPasswordUser}
          onClose={() => setResetPasswordUser(null)}
          onSuccess={() => showToast('تم إعادة تعيين كلمة المرور بنجاح')}
        />
      )}
    </div>
  );
}
