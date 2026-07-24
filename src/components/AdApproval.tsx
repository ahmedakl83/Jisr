import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Clock, 
  AlertCircle,
  MapPin,
  Tag,
  User
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Listing {
  id: number;
  userId: number;
  userName: string;
  title: string;
  description: string;
  price: string;
  category: string;
  location: string;
  district: string;
  image: string;
  status: 'نشط' | 'قيد المراجعة' | 'مرفوض';
  createdAt: string;
}

export const AdApproval = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('قيد المراجعة');
  const [selectedAd, setSelectedAd] = useState<Listing | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const fetchListings = async () => {
    try {
      const response = await fetch('/api/listings');
      const data = await response.json();
      setListings(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      const response = await fetch(`/api/listings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'نشط' })
      });
      if (!response.ok) throw new Error('فشل قبول الإعلان');
      setListings(listings.map(ad => 
        ad.id === id ? { ...ad, status: 'نشط' } : ad
      ));
      alert('تم قبول الإعلان بنجاح');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    }
  };

  const handleReject = async (id: number) => {
    if (window.confirm('هل أنت متأكد من رفض هذا الإعلان؟')) {
      try {
        const response = await fetch(`/api/listings/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'مرفوض' })
        });
        if (!response.ok) throw new Error('فشل رفض الإعلان');
        setListings(listings.map(ad => 
          ad.id === id ? { ...ad, status: 'مرفوض' } : ad
        ));
        alert('تم رفض الإعلان');
      } catch (error) {
        alert(error instanceof Error ? error.message : 'حدث خطأ ما');
      }
    }
  };

  const filteredListings = listings.filter(ad => {
    return statusFilter === 'الكل' || ad.status === statusFilter;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">إعلانات قيد المراجعة</p>
              <p className="text-2xl font-extrabold text-slate-800">{listings.filter(l => l.status === 'قيد المراجعة').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">إعلانات نشطة</p>
              <p className="text-2xl font-extrabold text-slate-800">{listings.filter(l => l.status === 'نشط').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-jisr-blue/5 text-jisr-blue rounded-2xl">
              <ShoppingBag size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">إجمالي الإعلانات</p>
              <p className="text-2xl font-extrabold text-slate-800">{listings.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <ShoppingBag className="text-jisr-orange" size={24} />
            مراجعة الإعلانات الجديدة
          </h2>
          <div className="flex items-center gap-4">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border-none rounded-xl px-4 py-2 text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-jisr-orange/20"
            >
              <option value="الكل">الكل</option>
              <option value="قيد المراجعة">قيد المراجعة</option>
              <option value="نشط">نشط</option>
              <option value="مرفوض">مرفوض</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="px-8 py-5 font-semibold">الإعلان</th>
                <th className="px-8 py-5 font-semibold">المعلن</th>
                <th className="px-8 py-5 font-semibold">التصنيف / الموقع</th>
                <th className="px-8 py-5 font-semibold">السعر</th>
                <th className="px-8 py-5 font-semibold">الحالة</th>
                <th className="px-8 py-5 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-8 py-6">
                      <div className="h-12 bg-slate-50 rounded-xl w-full"></div>
                    </td>
                  </tr>
                ))
              ) : filteredListings.length > 0 ? (
                filteredListings.map((ad) => (
                  <tr key={ad.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden">
                          <img src={ad.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{ad.title}</p>
                          <p className="text-[10px] text-slate-400 truncate max-w-[200px]">{ad.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-slate-400" />
                        <span className="text-sm font-medium text-slate-600">{ad.userName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-[10px] text-slate-500">
                          <Tag size={12} />
                          {ad.category}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500">
                          <MapPin size={12} />
                          {ad.location} - {ad.district}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-bold text-jisr-blue">{ad.price}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit",
                        ad.status === 'قيد المراجعة' ? "bg-amber-50 text-amber-600" : 
                        ad.status === 'نشط' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                      )}>
                        {ad.status === 'قيد المراجعة' ? <Clock size={12} /> : 
                         ad.status === 'نشط' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        {ad.status}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => { setSelectedAd(ad); setShowViewModal(true); }}
                          className="p-2 text-jisr-blue hover:bg-slate-100 rounded-xl transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                        {ad.status === 'قيد المراجعة' && (
                          <>
                            <button 
                              onClick={() => handleApprove(ad.id)}
                              className="px-3 py-1.5 bg-emerald-500 text-white text-[10px] font-bold rounded-lg hover:bg-emerald-600 transition-colors"
                            >
                              قبول
                            </button>
                            <button 
                              onClick={() => handleReject(ad.id)}
                              className="px-3 py-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-lg hover:bg-rose-600 transition-colors"
                            >
                              رفض
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-400">
                    <AlertCircle size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-lg font-bold">لا توجد إعلانات للمراجعة</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Ad Modal */}
      {showViewModal && selectedAd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-jisr-blue/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-extrabold text-slate-800">تفاصيل الإعلان</h3>
              <button onClick={() => setShowViewModal(false)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-xl">
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="rounded-3xl overflow-hidden border border-slate-100 aspect-square">
                <img src={selectedAd.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800 mb-2">{selectedAd.title}</h2>
                  <p className="text-jisr-blue font-bold text-xl">{selectedAd.price}</p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Tag size={18} className="text-jisr-orange" />
                    <span>التصنيف: {selectedAd.category}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <MapPin size={18} className="text-jisr-orange" />
                    <span>الموقع: {selectedAd.location} - {selectedAd.district}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <User size={18} className="text-jisr-orange" />
                    <span>المعلن: {selectedAd.userName}</span>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-sm text-slate-600 leading-relaxed">{selectedAd.description}</p>
                </div>
                {selectedAd.status === 'قيد المراجعة' && (
                  <div className="flex gap-4 pt-4">
                    <button 
                      onClick={() => { handleApprove(selectedAd.id); setShowViewModal(false); }}
                      className="flex-1 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                    >
                      قبول الإعلان
                    </button>
                    <button 
                      onClick={() => { handleReject(selectedAd.id); setShowViewModal(false); }}
                      className="flex-1 py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                    >
                      رفض الإعلان
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
