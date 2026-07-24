import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as any)?.email || '';
  const login = useAuthStore((s) => s.login);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authService.verifyOtp({ email, code });
      if (data.token && data.user) {
        login(data.token, data.user);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.errors?.code?.[0] || err.response?.data?.message || 'رمز غير صحيح');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authService.resendOtp({ email });
      setResendMsg('تم إرسال رمز جديد');
    } catch {
      setResendMsg('يرجى الانتظار قبل إعادة الإرسال');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow p-8">
        <h1 className="text-2xl font-bold text-center mb-2">التحقق من البريد</h1>
        <p className="text-gray-500 text-sm text-center mb-6">أدخل الرمز المرسل إلى {email}</p>

        {import.meta.env.DEV && (
          <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 mb-4 text-sm text-yellow-800 text-center">
            🛠️ وضع التطوير — الرمز الثابت: <strong>123456</strong>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={6}
            placeholder="000000"
            className="w-full border rounded-lg px-3 py-2 text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'جارٍ التحقق...' : 'تحقق'}
          </button>
        </form>
        <button onClick={handleResend} className="mt-3 w-full text-sm text-blue-600 hover:underline">
          إعادة إرسال الرمز
        </button>
        {resendMsg && <p className="text-green-600 text-sm text-center mt-2">{resendMsg}</p>}
      </div>
    </div>
  );
}
