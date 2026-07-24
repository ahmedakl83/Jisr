import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/authStore';
import type { News, PaginatedResponse } from '../../types';

export default function NewsPage() {
  const { isAdmin } = useAuth();
  const { adminViewMode } = useAuthStore();
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<PaginatedResponse<News>>('/news').then(({ data }) => {
      setNews(data.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">الأخبار</h1>
        {isAdmin && adminViewMode && (
          <Link
            to="/admin/news"
            className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
          >
            <Edit2 className="w-4 h-4" />
            <span>إدارة الأخبار</span>
          </Link>
        )}
      </div>

      {isAdmin && adminViewMode && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4 text-sm text-orange-800">
          🔧 أنت في وضع الإدارة - يمكنك إدارة جميع الأخبار من لوحة التحكم
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {news.map((item) => (
          <Link 
            key={item.id} 
            to={`/news/${item.id}`}
            className="bg-white rounded-xl shadow overflow-hidden hover:shadow-lg transition-shadow"
          >
            {(item.image || item.image_url) ? (
              <img 
                src={item.image || item.image_url} 
                alt={item.title} 
                className="w-full h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">لا توجد صورة</span>
              </div>
            )}
            <div className="p-4">
              <h2 className="font-semibold text-lg hover:text-blue-600 transition-colors cursor-pointer">
                {item.title}
              </h2>
              {item.description && (
                <p className="text-gray-600 text-sm mt-2 line-clamp-2">{item.description}</p>
              )}
              <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                {item.published_at && (
                  <span>{new Date(item.published_at).toLocaleDateString('ar-EG')}</span>
                )}
                {item.source && (
                  <span>
                    {item.source_url ? (
                      <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="hover:underline" onClick={e => e.stopPropagation()}>
                        المصدر: {item.source}
                      </a>
                    ) : (
                      `المصدر: ${item.source}`
                    )}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
