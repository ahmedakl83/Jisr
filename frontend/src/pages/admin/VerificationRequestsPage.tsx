import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';

interface VerificationRequest {
  id: number;
  type: string;
  status: string;
  document_url: string;
  created_at: string;
  user: { id: number; name: string; email: string };
}

export default function VerificationRequestsPage() {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [reason, setReason] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    const { data } = await api.get<{ data: VerificationRequest[] }>('/admin/verifications', {
      params: { status: 'معلق' },
    });
    setRequests(data.data);
    setLoading(false);
  };

  useEffect(() => { fetchRequests(); }, []);

  const approve = async (id: number) => {
    await api.put(`/admin/verifications/${id}`, { action: 'approve' });
    fetchRequests();
  };

  const reject = async (id: number) => {
    if (!reason.trim()) return;
    await api.put(`/admin/verifications/${id}`, { action: 'reject', reason });
    setRejectId(null);
    setReason('');
    fetchRequests();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="text-gray-600 hover:text-gray-900">
          <ArrowRight className="w-6 h-6" />
        </Link>
        <h1 className="text-2xl font-bold">طلبات التوثيق</h1>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">جارٍ التحميل...</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-gray-400">لا توجد طلبات معلقة</div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div key={req.id} className="bg-white rounded-xl shadow p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{req.user.name}</p>
                  <p className="text-gray-400 text-sm">{req.user.email}</p>
                  <p className="text-sm mt-1">نوع الوثيقة: {req.type}</p>
                  <p className="text-xs text-gray-400">{new Date(req.created_at).toLocaleDateString('ar-EG')}</p>
                </div>
                <a href={req.document_url} target="_blank" rel="noreferrer"
                  className="text-blue-600 text-sm hover:underline">
                  عرض الوثيقة
                </a>
              </div>

              {rejectId === req.id ? (
                <div className="mt-3 flex gap-2">
                  <input value={reason} onChange={(e) => setReason(e.target.value)}
                    placeholder="سبب الرفض" className="flex-1 border rounded-lg px-3 py-1 text-sm" />
                  <button onClick={() => reject(req.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm">تأكيد</button>
                  <button onClick={() => setRejectId(null)}
                    className="bg-gray-100 px-3 py-1 rounded-lg text-sm">إلغاء</button>
                </div>
              ) : (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => approve(req.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700">قبول</button>
                  <button onClick={() => setRejectId(req.id)}
                    className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-sm hover:bg-red-200">رفض</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
