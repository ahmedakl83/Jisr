import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Clock, 
  AlertCircle,
  Download,
  ExternalLink
} from 'lucide-react';
import { cn } from '../lib/utils';

interface VerificationRequest {
  id: number;
  userName: string;
  userRole: string;
  documentType: 'إقامة' | 'جواز سفر' | 'هوية ضريبية';
  requestDate: string;
  status: 'معلق' | 'مرفوض' | 'مقبول';
  documentUrl: string;
}

export const VerificationRequests = () => {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('الكل');
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const handleApprove = async (id: number) => {
    try {
      const response = await fetch(`/api/verifications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'مقبول' })
      });
      if (!response.ok) throw new Error('فشل قبول الطلب');
      setRequests(requests.map(req => 
        req.id === id ? { ...req, status: 'مقبول' } : req
      ));
      alert('تم قبول طلب التوثيق بنجاح');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    }
  };

  const handleReject = async (id: number) => {
    if (window.confirm('هل أنت متأكد من رفض هذا الطلب؟')) {
      try {
        const response = await fetch(`/api/verifications/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'مرفوض' })
        });
        if (!response.ok) throw new Error('فشل رفض الطلب');
        setRequests(requests.map(req => 
          req.id === id ? { ...req, status: 'مرفوض' } : req
        ));
        alert('تم رفض طلب التوثيق');
      } catch (error) {
        alert(error instanceof Error ? error.message : 'حدث خطأ ما');
      }
    }
  };

  const handleView = (req: VerificationRequest) => {
    setSelectedRequest(req);
    setShowViewModal(true);
  };

  const handleDownload = (req: VerificationRequest) => {
    alert(`بدء تحميل وثيقة: ${req.documentType} - ${req.userName}`);
    // In a real app, this would trigger a file download
  };

  useEffect(() => {
    fetch('/api/verifications')
      .then(res => res.json())
      .then(data => {
        setRequests(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch verifications:', err);
        setLoading(false);
      });
  }, []);

  const filteredRequests = requests.filter(req => {
    return statusFilter === 'الكل' || req.status === statusFilter;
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
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">طلبات معلقة</p>
              <p className="text-2xl font-extrabold text-slate-800">{requests.filter(r => r.status === 'معلق').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">تم قبولها اليوم</p>
              <p className="text-2xl font-extrabold text-slate-800">12</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">مرفوضة مؤخراً</p>
              <p className="text-2xl font-extrabold text-slate-800">3</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="text-jisr-orange" size={24} />
            مراجعة وثائق الهوية
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-400">تصفية حسب الحالة:</label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border-none rounded-xl px-4 py-2 text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-jisr-orange/20"
              >
                <option value="الكل">الكل</option>
                <option value="معلق">معلق</option>
                <option value="مقبول">مقبول</option>
                <option value="مرفوض">مرفوض</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="px-8 py-5 font-semibold">المستخدم</th>
                <th className="px-8 py-5 font-semibold">نوع الوثيقة</th>
                <th className="px-8 py-5 font-semibold">تاريخ الطلب</th>
                <th className="px-8 py-5 font-semibold">الحالة</th>
                <th className="px-8 py-5 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-8 py-6">
                      <div className="h-12 bg-slate-50 rounded-xl w-full"></div>
                    </td>
                  </tr>
                ))
              ) : filteredRequests.length > 0 ? (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-400">
                        {req.userName[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{req.userName}</p>
                        <p className="text-[10px] text-slate-400">{req.userRole}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                      <FileText size={16} className="text-slate-400" />
                      {req.documentType}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-400 font-mono">
                    {req.requestDate}
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit",
                      req.status === 'معلق' ? "bg-amber-50 text-amber-600" : 
                      req.status === 'مقبول' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                    )}>
                      {req.status === 'معلق' ? <Clock size={12} /> : 
                       req.status === 'مقبول' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                      {req.status}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleView(req)}
                        className="p-2 text-jisr-blue hover:bg-slate-100 rounded-xl transition-colors" 
                        title="عرض الوثيقة"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => handleDownload(req)}
                        className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors" 
                        title="تحميل"
                      >
                        <Download size={18} />
                      </button>
                      <div className="h-6 w-[1px] bg-slate-100 mx-1"></div>
                      {req.status === 'معلق' && (
                        <>
                          <button 
                            onClick={() => handleApprove(req.id)}
                            className="px-3 py-1.5 bg-emerald-500 text-white text-[10px] font-bold rounded-lg hover:bg-emerald-600 transition-colors"
                          >
                            قبول
                          </button>
                          <button 
                            onClick={() => handleReject(req.id)}
                            className="px-3 py-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-lg hover:bg-rose-600 transition-colors"
                          >
                            رفض
                          </button>
                        </>
                      )}
                      {req.status !== 'معلق' && (
                        <span className="text-[10px] font-bold text-slate-400 px-3">تمت المعالجة</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center text-slate-400">
                  <AlertCircle size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-bold">لا توجد طلبات تطابق هذا الفلتر</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* View Document Modal */}
      {showViewModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-jisr-blue/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-jisr-orange rounded-xl flex items-center justify-center text-white">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800">مراجعة وثيقة: {selectedRequest.documentType}</h3>
                  <p className="text-xs text-slate-400">المستخدم: {selectedRequest.userName}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowViewModal(false)} 
                className="p-2 text-slate-400 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-8">
              <div className="bg-slate-100 rounded-3xl overflow-hidden border-4 border-slate-50 aspect-[16/9] relative group">
                <img 
                  src={selectedRequest.documentUrl} 
                  alt="Document Preview" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <a 
                    href={selectedRequest.documentUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-4 bg-white rounded-2xl text-jisr-blue hover:scale-110 transition-transform"
                    title="فتح في نافذة جديدة"
                  >
                    <ExternalLink size={24} />
                  </a>
                  <button 
                    onClick={() => handleDownload(selectedRequest)}
                    className="p-4 bg-white rounded-2xl text-slate-800 hover:scale-110 transition-transform"
                    title="تحميل الوثيقة"
                  >
                    <Download size={24} />
                  </button>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2",
                    selectedRequest.status === 'معلق' ? "bg-amber-100 text-amber-700" : 
                    selectedRequest.status === 'مقبول' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                  )}>
                    الحالة الحالية: {selectedRequest.status}
                  </div>
                </div>
                {selectedRequest.status === 'معلق' && (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => {
                        handleApprove(selectedRequest.id);
                        setShowViewModal(false);
                      }}
                      className="px-8 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                    >
                      قبول الوثيقة
                    </button>
                    <button 
                      onClick={() => {
                        handleReject(selectedRequest.id);
                        setShowViewModal(false);
                      }}
                      className="px-8 py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                    >
                      رفض الوثيقة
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
