import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Edit2, Trash2 } from 'lucide-react';
import api from '../../services/api';
import type { Place, PaginatedResponse } from '../../types';

interface Category {
  id: number;
  name: string;
}

export default function PlacesManagement() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    address: '',
    google_maps_url: '',
    phone: '',
    phones: [''],
    fax: '',
    emails: [''],
    social_media: [''],
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchPlaces = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<PaginatedResponse<Place>>('/admin/places');
      setPlaces(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlaces();
    api.get<{ categories: Category[] }>('/categories?type=place')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  const openAddModal = () => {
    setEditingPlace(null);
    setForm({
      name: '',
      description: '',
      category: '',
      address: '',
      google_maps_url: '',
      phone: '',
      phones: [''],
      fax: '',
      emails: [''],
      social_media: [''],
    });
    setImageFile(null);
    setShowModal(true);
  };

  const openEditModal = (place: Place) => {
    setEditingPlace(place);
    setForm({
      name: place.name,
      description: place.description,
      category: place.category,
      address: place.address || '',
      google_maps_url: place.google_maps_url || '',
      phone: place.phone || '',
      phones: place.phones && place.phones.length > 0 ? place.phones : [''],
      fax: place.fax || '',
      emails: place.emails && place.emails.length > 0 ? place.emails : [''],
      social_media: place.social_media && place.social_media.length > 0 ? place.social_media : [''],
    });
    setImageFile(null);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let image_url = editingPlace?.image_url;
      if (imageFile) {
        const fd = new FormData();
        fd.append('file', imageFile);
        fd.append('folder', 'places');
        const { data } = await api.post<{ url: string }>('/upload', fd);
        image_url = data.url;
      }

      const payload = {
        ...form,
        phones: form.phones.filter(p => p.trim()),
        emails: form.emails.filter(e => e.trim()),
        social_media: form.social_media.filter(s => s.trim()),
        image_url,
      };

      if (editingPlace) {
        await api.put(`/admin/places/${editingPlace.id}`, payload);
      } else {
        await api.post('/admin/places', payload);
      }
      setShowModal(false);
      fetchPlaces();
    } catch (err: any) {
      alert(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المكان؟')) return;
    try {
      await api.delete(`/admin/places/${id}`);
      fetchPlaces();
    } catch (err: any) {
      alert(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const addField = (field: 'phones' | 'emails' | 'social_media') => {
    setForm({ ...form, [field]: [...form[field], ''] });
  };

  const removeField = (field: 'phones' | 'emails' | 'social_media', index: number) => {
    const newArray = form[field].filter((_, i) => i !== index);
    setForm({ ...form, [field]: newArray.length > 0 ? newArray : [''] });
  };

  const updateField = (field: 'phones' | 'emails' | 'social_media', index: number, value: string) => {
    const newArray = [...form[field]];
    newArray[index] = value;
    setForm({ ...form, [field]: newArray });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="text-gray-600 hover:text-gray-900">
          <ArrowRight className="w-6 h-6" />
        </Link>
        <h1 className="text-2xl font-bold">إدارة الأماكن</h1>
        <button
          onClick={openAddModal}
          className="mr-auto flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مكان</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">الاسم</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">التصنيف</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">العنوان</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">التقييم</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {places.map((place) => (
                <tr key={place.id}>
                  <td className="px-4 py-3">{place.name}</td>
                  <td className="px-4 py-3">{place.category}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{place.address}</td>
                  <td className="px-4 py-3">
                    <span className="text-yellow-500">★</span> {place.avg_rating?.toFixed(1)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(place)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(place.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">
              {editingPlace ? 'تعديل المكان' : 'إضافة مكان جديد'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">اسم المكان</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">التصنيف</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  <option value="">اختر التصنيف</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الوصف</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">العنوان</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">رابط خرائط جوجل (اختياري)</label>
                <input
                  type="url"
                  value={form.google_maps_url}
                  onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="https://maps.google.com/..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الهاتف الرئيسي (اختياري)</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">هواتف إضافية (اختياري)</label>
                {form.phones.map((phone, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      value={phone}
                      onChange={(e) => updateField('phones', idx, e.target.value)}
                      className="flex-1 border rounded-lg px-3 py-2"
                      placeholder="رقم الهاتف"
                    />
                    {form.phones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeField('phones', idx)}
                        className="text-red-600 hover:text-red-700"
                      >
                        حذف
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addField('phones')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + إضافة هاتف
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الفاكس (اختياري)</label>
                <input
                  value={form.fax}
                  onChange={(e) => setForm({ ...form, fax: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">البريد الإلكتروني (اختياري)</label>
                {form.emails.map((email, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => updateField('emails', idx, e.target.value)}
                      className="flex-1 border rounded-lg px-3 py-2"
                      placeholder="example@email.com"
                    />
                    {form.emails.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeField('emails', idx)}
                        className="text-red-600 hover:text-red-700"
                      >
                        حذف
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addField('emails')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + إضافة بريد إلكتروني
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">صورة المكان</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  {editingPlace ? 'تحديث' : 'إضافة'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 py-2 rounded-lg hover:bg-gray-200"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
