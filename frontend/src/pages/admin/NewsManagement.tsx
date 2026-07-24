import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye } from 'lucide-react';
import api from '../../services/api';
import type { News, PaginatedResponse } from '../../types';

export default function NewsManagement() {
  const navigate = useNavigate();
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', description: '', content: '', source: '', status: 'مسودة' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    const { data } = await api.get<PaginatedResponse<News>>('/admin/news');
    setNews(data.data);
    setLoading(false);
  };

  useEffect(() => { fetchNews(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      let image_url = currentImageUrl; // استخدم الصورة الحالية إذا لم يتم رفع صورة جديدة
      
      if (imageFile) {
        const fd = new FormData();
        fd.append('file', imageFile);
        fd.append('folder', 'news');
        try {
          const { data } = await api.post<{ url: string }>('/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          image_url = data.url;
          console.log('✅ Image uploaded successfully:', image_url);
        } catch (uploadError: any) {
          console.log('=== FULL UPLOAD ERROR ===');
          console.log('Status:', uploadError.response?.status);
          console.log('Response data:', JSON.stringify(uploadError.response?.data, null, 2));
          console.log('Errors object:', JSON.stringify(uploadError.response?.data?.errors, null, 2));
          console.log('========================');
          
          const errorDetails = uploadError.response?.data?.errors 
            ? Object.entries(uploadError.response.data.errors).map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`).join('\n')
            : uploadError.response?.data?.message || 'لا توجد تفاصيل';
          alert('خطأ في رفع الصورة:\n' + errorDetails);
          return;
        }
      }
      
      const payload: any = {
        title: form.title,
        description: form.description,
        content: form.content,
        status: form.status,
      };
      
      if (form.source) payload.source = form.source;
      if (image_url) payload.image = image_url;

      console.log('📤 Payload being sent:', JSON.stringify(payload, null, 2));

      if (editingId) {
        const response = await api.put(`/admin/news/${editingId}`, payload);
        console.log('✅ Update response:', response.data);
      } else {
        const response = await api.post('/admin/news', payload);
        console.log('✅ Create response:', response.data);
      }
      
      setForm({ title: '', description: '', content: '', source: '', status: 'مسودة' });
      setImageFile(null);
      setCurrentImageUrl('');
      setShowForm(false);
      setEditingId(null);
      fetchNews();
    } catch (error: any) {
      console.error('❌ Error submitting news:', error);
      console.error('❌ Error response:', error.response?.data);
      alert(error.response?.data?.message || 'حدث خطأ أثناء حفظ الخبر');
    }
  };

  const editNews = (item: News) => {
    setForm({
      title: item.title,
      description: item.description || '',
      content: item.content || '',
      source: item.source || '',
      status: item.status,
    });
    setCurrentImageUrl(item.image || '');
    setEditingId(item.id);
    setShowForm(true);
  };

  const deleteNews = async (id: number) => {
    if (!confirm('هل تريد حذف هذا الخبر؟')) return;
    await api.delete(`/admin/news/${id}`);
    fetchNews();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="text-gray-600 hover:text-gray-900">
            <ArrowRight className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">إدارة الأخبار</h1>
        </div>
        <button onClick={() => {
          setShowForm(!showForm);
          if (showForm) {
            setForm({ title: '', description: '', content: '', source: '', status: 'مسودة' });
            setCurrentImageUrl('');
            setImageFile(null);
            setEditingId(null);
          }
        }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          {showForm ? 'إلغاء' : '+ خبر جديد'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">عنوان الخبر</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="عنوان الخبر" className="w-full border rounded-lg px-3 py-2" required />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">وصف مختصر</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="وصف مختصر للخبر" rows={2} className="w-full border rounded-lg px-3 py-2" required />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">متن الخبر</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="محتوى الخبر الكامل" rows={6} className="w-full border rounded-lg px-3 py-2" required />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">المصدر (اختياري)</label>
            <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}
              placeholder="مصدر الخبر" className="w-full border rounded-lg px-3 py-2" />
          </div>
          
          <div className="flex gap-4">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm">
              <option value="مسودة">مسودة</option>
              <option value="منشور">منشور</option>
            </select>
            <div className="flex-1">
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="border rounded-lg px-3 py-2 text-sm w-full" />
              {currentImageUrl && !imageFile && (
                <p className="text-xs text-gray-500 mt-1">الصورة الحالية: {currentImageUrl.split('/').pop()}</p>
              )}
            </div>
          </div>
          
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            {editingId ? 'تحديث الخبر' : 'نشر الخبر'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>
      ) : (
        <div className="space-y-3">
          {news.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow p-4">
              <div className="flex gap-4">
                {item.image && (
                  <img src={item.image} alt={item.title} className="w-24 h-24 object-cover rounded-lg flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{item.title}</h3>
                      {item.description && (
                        <p className="text-gray-600 text-sm mt-1">{item.description}</p>
                      )}
                      {item.content && (
                        <p className="text-gray-500 text-xs mt-2 line-clamp-2">{item.content}</p>
                      )}
                      {item.source && (
                        <p className="text-gray-400 text-xs mt-1">المصدر: {item.source}</p>
                      )}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${item.status === 'منشور' ? 'bg-green-100 text-green-700' : 'bg-gray-100'}`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => navigate(`/news/${item.id}`, { state: { fromAdmin: true } })}
                      className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded hover:bg-purple-200 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      معاينة
                    </button>
                    <button onClick={() => editNews(item)}
                      className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200">
                      تعديل
                    </button>
                    <button onClick={() => deleteNews(item.id)}
                      className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200">
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
