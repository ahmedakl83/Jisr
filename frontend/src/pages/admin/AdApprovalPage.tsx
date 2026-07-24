import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import api from '../../services/api';
import type { Listing, PaginatedResponse } from '../../types';

interface Category {
  id: number;
  name: string;
}

const STATUS_OPTIONS = [
  { value: '', label: 'الكل' },
  { value: 'نشط', label: 'نشط' },
  { value: 'قيد المراجعة', label: 'قيد المراجعة' },
  { value: 'مرفوض', label: 'مرفوض' },
];

const STATUS_CHANGE_OPTIONS = [
  { value: 'نشط', label: 'نشط' },
  { value: 'قيد المراجعة', label: 'قيد المراجعة' },
  { value: 'مرفوض', label: 'مرفوض' },
];

const STATUS_BADGE: Record<string, string> = {
  'نشط': 'bg-green-100 text-green-700',
  'قيد المراجعة': 'bg-yellow-100 text-yellow-700',
  'مرفوض': 'bg-red-100 text-red-700',
};

export default function AdApprovalPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  // Reject modal
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Delete confirm
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Status change loading per listing
  const [statusChanging, setStatusChanging] = useState<number | null>(null);

  const fetchListings = async (page = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page };
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;

      const { data } = await api.get<PaginatedResponse<Listing>>('/admin/listings', { params });
      setListings(data.data);
      setCurrentPage(data.current_page);
      setLastPage(data.last_page);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await api.get<{ data: Category[] } | Category[]>('/categories');
      const list = Array.isArray(data) ? data : ((data as { data: Category[] }).data ?? []);
      setCategories(list);
    } catch {
      setCategories([]);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchListings(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter]);

  const approve = async (id: number) => {
    await api.post(`/admin/listings/${id}/approve`);
    fetchListings(currentPage);
  };

  const reject = async (id: number) => {
    if (!rejectReason.trim()) return;
    await api.post(`/admin/listings/${id}/reject`, { reason: rejectReason });
    setRejectId(null);
    setRejectReason('');
    fetchListings(currentPage);
  };

  const feature = async (id: number) => {
    await api.post(`/admin/listings/${id}/feature`);
    fetchListings(currentPage);
  };

  const deleteListing = async (id: number) => {
    await api.delete(`/admin/listings/${id}`);
    setDeleteId(null);
    fetchListings(currentPage);
  };

  const changeStatus = async (id: number, status: string) => {
    setStatusChanging(id);
    try {
      await api.put(`/admin/listings/${id}/status`, { status });
      fetchListings(currentPage);
    } finally {
      setStatusChanging(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="text-gray-600 hover:text-gray-900">
          <ArrowRight className="w-6 h-6" />
        </Link>
        <h1 className="text-2xl font-bold">إدارة الإعلانات</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="">كل التصنيفات</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 text-gray-400">لا توجد إعلانات</div>
      ) : (
        <>
          <div className="space-y-4">
            {listings.map((listing) => (
              <div key={listing.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex gap-4">
                  {listing.image_url && (
                    <img src={listing.image_url} alt={listing.title} className="w-24 h-20 object-cover rounded-lg" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{listing.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[listing.status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {listing.status}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1 line-clamp-2">{listing.description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {listing.category}
                      {listing.city && ` • ${listing.city}`}
                      {listing.location && ` - ${listing.location}`}
                      {listing.price ? ` • ${listing.price.toLocaleString('ar')} ₺` : ''}
                      {listing.user && ` • ${listing.user.name}`}
                    </p>
                  </div>
                </div>

                {rejectId === listing.id ? (
                  <div className="mt-3 flex gap-2">
                    <input
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="سبب الرفض"
                      className="flex-1 border rounded-lg px-3 py-1 text-sm"
                    />
                    <button onClick={() => reject(listing.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700">
                      تأكيد الرفض
                    </button>
                    <button onClick={() => setRejectId(null)}
                      className="bg-gray-100 px-3 py-1 rounded-lg text-sm">
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 mt-3 items-center">
                    <button onClick={() => approve(listing.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700">
                      قبول
                    </button>
                    <button onClick={() => setRejectId(listing.id)}
                      className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-sm hover:bg-red-200">
                      رفض
                    </button>
                    <button onClick={() => feature(listing.id)}
                      className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-sm hover:bg-yellow-200">
                      {listing.is_featured ? 'إلغاء التمييز' : 'تمييز'}
                    </button>

                    {/* Status dropdown — 10.3 */}
                    <select
                      value={listing.status}
                      disabled={statusChanging === listing.id}
                      onChange={(e) => changeStatus(listing.id, e.target.value)}
                      className="border rounded-lg px-2 py-1 text-sm bg-white disabled:opacity-50"
                    >
                      {STATUS_CHANGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>

                    {/* Delete button — 10.2 */}
                    <button
                      onClick={() => setDeleteId(listing.id)}
                      className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 mr-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                disabled={currentPage === 1}
                onClick={() => fetchListings(currentPage - 1)}
                className="px-3 py-1 rounded-lg border text-sm disabled:opacity-40 hover:bg-gray-50"
              >
                السابق
              </button>
              <span className="px-3 py-1 text-sm text-gray-600">
                {currentPage} / {lastPage}
              </span>
              <button
                disabled={currentPage === lastPage}
                onClick={() => fetchListings(currentPage + 1)}
                className="px-3 py-1 rounded-lg border text-sm disabled:opacity-40 hover:bg-gray-50"
              >
                التالي
              </button>
            </div>
          )}
        </>
      )}

      {/* Delete confirmation dialog — 10.2 */}
      {deleteId !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
            <h2 className="text-lg font-bold mb-2">تأكيد الحذف</h2>
            <p className="text-gray-600 text-sm mb-4">هل أنت متأكد من حذف هذا الإعلان؟ لا يمكن التراجع عن هذه العملية.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg bg-gray-100 text-sm hover:bg-gray-200"
              >
                إلغاء
              </button>
              <button
                onClick={() => deleteListing(deleteId)}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
