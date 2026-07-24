import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit2 } from 'lucide-react';
import api from '../../services/api';
import { TURKISH_CITIES } from '../../constants/cities';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/authStore';
import type { Listing, PaginatedResponse } from '../../types';

interface Category {
  id: number;
  name: string;
}

export default function MarketplacePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { adminViewMode } = useAuthStore();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', city: '', min_price: '', max_price: '' });

  useEffect(() => {
    // جلب التصنيفات
    api.get<{ categories: Category[] }>('/categories?type=listing')
      .then(({ data }) => setCategories(data.categories))
      .catch(() => setCategories([]));
    
    fetchListings();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get<PaginatedResponse<Listing>>('/listings', { params });
      setListings(data.data);
    } finally {
      setLoading(false);
    }
  };

  const handleListingClick = (listingId: number) => {
    if (!isAuthenticated) {
      navigate('/auth/register');
    } else {
      navigate(`/marketplace/${listingId}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">سوق الإعلانات</h1>
        <div className="flex gap-2">
          {isAdmin && adminViewMode && (
            <Link
              to="/admin/ads"
              className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
            >
              <Edit2 className="w-4 h-4" />
              <span>إدارة الإعلانات</span>
            </Link>
          )}
          {isAuthenticated && (
            <Link to="/marketplace/create" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              <Plus className="w-4 h-4" />
              <span>إضافة إعلان</span>
            </Link>
          )}
        </div>
      </div>

      {/* الفلاتر */}
      <div className="bg-white rounded-xl shadow p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">كل التصنيفات</option>
          {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
        <select
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">كل المدن</option>
          {TURKISH_CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
        </select>
        <input
          type="number"
          placeholder="السعر من"
          value={filters.min_price}
          onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="السعر إلى"
          value={filters.max_price}
          onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <button onClick={fetchListings} className="col-span-2 md:col-span-4 bg-gray-100 hover:bg-gray-200 py-2 rounded-lg text-sm">
          بحث
        </button>
      </div>

      {!isAuthenticated && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-sm text-yellow-800">
          سجّل دخولك لرؤية تفاصيل الإعلانات والتواصل مع البائعين
        </div>
      )}

      {isAdmin && adminViewMode && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4 text-sm text-orange-800">
          🔧 أنت في وضع الإدارة - يمكنك إدارة جميع الإعلانات من لوحة التحكم
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <button
              key={listing.id}
              onClick={() => handleListingClick(listing.id)}
              className={`bg-white rounded-xl shadow overflow-hidden hover:shadow-lg transition-shadow text-right w-full ${listing.is_featured ? 'ring-2 ring-yellow-400' : ''}`}
            >
              {listing.is_featured && (
                <div className="bg-yellow-400 text-xs text-center py-1 font-medium">⭐ مميز</div>
              )}
              {listing.image_url && (
                <img src={listing.image_url} alt={listing.title} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{listing.category}</span>
                <h3 className="font-semibold mt-2 mb-1">{listing.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-2">{listing.description}</p>
                {listing.price && (
                  <p className="text-blue-600 font-bold mt-2">{listing.price.toLocaleString('ar')} ₺</p>
                )}
                {listing.city && (
                  <p className="text-gray-400 text-xs mt-1">📍 {listing.city}{listing.location ? ` - ${listing.location}` : ''}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
