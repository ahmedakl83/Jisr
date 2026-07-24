import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import type { Place } from '../../types';

export default function PlaceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [place, setPlace] = useState<Place | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth/register');
      return;
    }
    api.get<{ place: Place }>(`/places/${id}`).then(({ data }) => setPlace(data.place));
  }, [id, isAuthenticated, navigate]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/places/${id}/reviews`, { rating, comment });
      setReviewMsg('تم إضافة تقييمك بنجاح');
      setComment('');
    } catch (err: any) {
      setReviewMsg(err.response?.data?.message || 'حدث خطأ');
    }
  };

  if (!place) return <div className="text-center py-12">جارٍ التحميل...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate('/directory')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
      >
        <ArrowRight className="w-5 h-5" />
        <span>العودة إلى الدليل</span>
      </button>
      {place.image_url && (
        <img src={place.image_url} alt={place.name} className="w-full h-56 object-cover rounded-xl mb-6" />
      )}
      <h1 className="text-2xl font-bold">{place.name}</h1>
      <span className="text-sm bg-gray-100 px-2 py-1 rounded-full">{place.category}</span>
      <div className="flex items-center gap-1 mt-2">
        <span className="text-yellow-500 text-lg">★</span>
        <span>{place.avg_rating?.toFixed(1) || '—'}</span>
        <span className="text-gray-400 text-sm">({place.reviews_count} تقييم)</span>
      </div>
      {place.description && <p className="text-gray-600 mt-3">{place.description}</p>}
      
      {/* معلومات الاتصال */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4 space-y-2">
        <h2 className="font-semibold mb-3">معلومات الاتصال</h2>
        {place.address && (
          <div className="flex items-start gap-2">
            <span className="text-gray-600">📍</span>
            <span className="text-sm">{place.address}</span>
          </div>
        )}
        {place.google_maps_url && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">🗺️</span>
            <a href={place.google_maps_url} target="_blank" rel="noopener noreferrer" 
               className="text-sm text-blue-600 hover:underline">
              عرض على خرائط جوجل
            </a>
          </div>
        )}
        {place.phone && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">📞</span>
            <a href={`tel:${place.phone}`} className="text-sm">{place.phone}</a>
          </div>
        )}
        {place.phones && place.phones.length > 0 && (
          <div className="flex items-start gap-2">
            <span className="text-gray-600">📱</span>
            <div className="flex flex-col gap-1">
              {place.phones.map((phone: string, idx: number) => (
                <a key={idx} href={`tel:${phone}`} className="text-sm">{phone}</a>
              ))}
            </div>
          </div>
        )}
        {place.fax && (
          <div className="flex items-center gap-2">
            <span className="text-gray-600">📠</span>
            <span className="text-sm">{place.fax}</span>
          </div>
        )}
        {place.emails && place.emails.length > 0 && (
          <div className="flex items-start gap-2">
            <span className="text-gray-600">✉️</span>
            <div className="flex flex-col gap-1">
              {place.emails.map((email: string, idx: number) => (
                <a key={idx} href={`mailto:${email}`} className="text-sm text-blue-600 hover:underline">{email}</a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* نموذج التقييم */}
      <div className="mt-8 bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">أضف تقييمك</h2>
        <form onSubmit={submitReview} className="space-y-3">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)}
                className={`text-2xl ${n <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
            ))}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="اكتب تعليقك (اختياري)" rows={3}
            className="w-full border rounded-lg px-3 py-2" />
          {reviewMsg && <p className="text-sm text-green-600">{reviewMsg}</p>}
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            إرسال التقييم
          </button>
        </form>
      </div>
    </div>
  );
}
