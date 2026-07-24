import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { TURKISH_CITIES } from '../../constants/cities';

interface Category {
  id: number;
  name: string;
}

export default function CreateListingPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ title: '', description: '', category: '', price: '', city: '', location: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // جلب التصنيفات
    api.get<{ categories: Category[] }>('/categories?type=listing')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      let image_url = '';
      if (imageFile) {
        const fd = new FormData();
        fd.append('file', imageFile);
        fd.append('folder', 'listings');
        const { data } = await api.post<{ url: string }>('/upload', fd);
        image_url = data.url;
      }
      await api.post('/listings', { ...form, price: form.price || null, image_url: image_url || undefined });
      navigate('/marketplace');
    } catch (err: any) {
      const apiErrors = err.response?.data?.errors || {};
      const mapped: Record<string, string> = {};
      Object.keys(apiErrors).forEach((k) => { mapped[k] = apiErrors[k][0]; });
      setErrors(mapped);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate('/marketplace')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
      >
        <ArrowRight className="w-5 h-5" />
        <span>العودة إلى السوق</span>
      </button>
      <h1 className="text-2xl font-bold mb-6">إضافة إعلان جديد</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">عنوان الإعلان</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border rounded-lg px-3 py-2" required />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">التصنيف</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border rounded-lg px-3 py-2" required>
            <option value="">اختر تصنيفاً</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">الوصف</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4} className="w-full border rounded-lg px-3 py-2" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">المدينة</label>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" required>
              <option value="">اختر المدينة</option>
              {TURKISH_CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">الحي/المنطقة (اختياري)</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" placeholder="مثال: الفاتح، شيشلي" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">السعر (اختياري)</label>
          <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">صورة الإعلان</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full border rounded-lg px-3 py-2" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'جارٍ النشر...' : 'نشر الإعلان'}
        </button>
      </form>
    </div>
  );
}
