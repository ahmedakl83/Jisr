import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import type { News } from '../../types';

export default function NewsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);

  // تحديد الصفحة التي جاء منها المستخدم
  const fromAdmin = location.state?.fromAdmin || document.referrer.includes('/admin/news');
  const backUrl = fromAdmin ? '/admin/news' : '/news';
  const backText = fromAdmin ? 'العودة إلى إدارة الأخبار' : 'العودة إلى الأخبار';

  useEffect(() => {
    if (id) {
      api.get<News>(`/news/${id}`).then(({ data }) => {
        setNews(data);
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>;
  if (!news) return <div className="text-center py-12 text-gray-400">الخبر غير موجود</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link to={backUrl} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
          <ArrowRight className="w-5 h-5" />
          <span>{backText}</span>
        </Link>
      </div>

      <article className="bg-white rounded-xl shadow overflow-hidden">
        {(news.image || news.image_url) ? (
          <img 
            src={news.image || news.image_url} 
            alt={news.title} 
            className="w-full h-64 object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400">لا توجد صورة</span>
          </div>
        )}
        
        <div className="p-6">
          <h1 className="text-3xl font-bold mb-4">{news.title}</h1>
          
          {news.description && (
            <p className="text-lg text-gray-700 mb-4 font-medium">{news.description}</p>
          )}
          
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6 pb-4 border-b">
            {news.published_at && (
              <span>{new Date(news.published_at).toLocaleDateString('ar-EG', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            )}
            {news.source && (
              <span>
                {news.source_url ? (
                  <a href={news.source_url} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-600">
                    المصدر: {news.source}
                  </a>
                ) : (
                  `المصدر: ${news.source}`
                )}
              </span>
            )}
          </div>
          
          {news.content && (
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-800 whitespace-pre-line leading-relaxed">{news.content}</p>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
