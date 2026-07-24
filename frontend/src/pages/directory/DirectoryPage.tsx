import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/authStore';
import type { Place, PaginatedResponse } from '../../types';

interface Category {
  id: number;
  name: string;
}

export default function DirectoryPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { adminViewMode } = useAuthStore();
  const navigate = useNavigate();
  const [places, setPlaces] = useState<Place[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');

  useEffect(() => {
    // جلب التصنيفات
    api.get<{ categories: Category[] }>('/categories?type=place')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await api.get<PaginatedResponse<Place>>('/places', {
          params: category ? { category } : {},
        });
        setPlaces(data.data);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [category]);

  const handlePlaceClick = (placeId: number) => {
    if (!isAuthenticated) {
      navigate('/auth/register');
    } else {
      navigate(`/directory/${placeId}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">دليل الأماكن</h1>
        {isAdmin && adminViewMode && (
          <Link
            to="/admin/places"
            className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
          >
            <Edit2 className="w-4 h-4" />
            <span>إدارة الأماكن</span>
          </Link>
        )}
      </div>

      <div className="flex gap-2 flex-wrap mb-6">
        <button onClick={() => setCategory('')}
          className={`px-3 py-1 rounded-full text-sm ${!category ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          الكل
        </button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => setCategory(c.name)}
            className={`px-3 py-1 rounded-full text-sm ${category === c.name ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
            {c.name}
          </button>
        ))}
      </div>

      {!isAuthenticated && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-sm text-yellow-800">
          سجّل دخولك لرؤية تفاصيل الأماكن والتواصل معها
        </div>
      )}

      {isAdmin && adminViewMode && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4 text-sm text-orange-800">
          🔧 أنت في وضع الإدارة - يمكنك إدارة جميع الأماكن من لوحة التحكم
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {places.map((place) => (
            <button
              key={place.id}
              onClick={() => handlePlaceClick(place.id)}
              className="bg-white rounded-xl shadow p-4 hover:shadow-md transition-shadow text-right w-full"
            >
              {place.image_url && (
                <img src={place.image_url} alt={place.name} className="w-full h-36 object-cover rounded-lg mb-3" />
              )}
              <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{place.category}</span>
              <h3 className="font-semibold mt-2">{place.name}</h3>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-yellow-500">★</span>
                <span className="text-sm">{place.avg_rating?.toFixed(1) || '—'}</span>
              </div>
              {isAuthenticated && place.address && (
                <p className="text-gray-500 text-xs mt-1">📍 {place.address}</p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
