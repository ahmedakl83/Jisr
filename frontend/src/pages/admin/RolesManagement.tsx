import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import type { Role } from '../../types';

export default function RolesManagement() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [newRole, setNewRole] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchRoles = async () => {
    const { data } = await api.get<{ roles: Role[] }>('/admin/roles');
    setRoles(data.roles);
    setLoading(false);
  };

  useEffect(() => { fetchRoles(); }, []);

  const createRole = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/roles', newRole);
      setNewRole({ name: '', description: '' });
      setMsg('تم إنشاء الدور بنجاح');
      fetchRoles();
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const deleteRole = async (id: number) => {
    if (!confirm('هل تريد حذف هذا الدور؟')) return;
    try {
      await api.delete(`/admin/roles/${id}`);
      fetchRoles();
    } catch (err: any) {
      alert(err.response?.data?.message || 'لا يمكن حذف الدور');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="text-gray-600 hover:text-gray-900">
          <ArrowRight className="w-6 h-6" />
        </Link>
        <h1 className="text-2xl font-bold">إدارة الأدوار</h1>
      </div>

      <form onSubmit={createRole} className="bg-white rounded-xl shadow p-4 mb-6 flex gap-3">
        <input value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
          placeholder="اسم الدور" className="flex-1 border rounded-lg px-3 py-2 text-sm" required />
        <input value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
          placeholder="الوصف (اختياري)" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
          إضافة
        </button>
      </form>
      {msg && <p className="text-sm text-green-600 mb-4">{msg}</p>}

      {loading ? (
        <div className="text-center py-8 text-gray-400">جارٍ التحميل...</div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {roles.map((role) => (
            <div key={role.id} className="flex items-center justify-between px-4 py-3 border-b last:border-0">
              <div>
                <p className="font-medium">{role.name}</p>
                {role.description && <p className="text-gray-400 text-xs">{role.description}</p>}
              </div>
              {role.name !== 'مدير النظام' && (
                <button onClick={() => deleteRole(role.id)}
                  className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">
                  حذف
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
