import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '', name: '', email: '', phone: '',
    password: '', password_confirmation: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await authService.register(form);
      navigate('/auth/verify-otp', { state: { email: form.email } });
    } catch (err: any) {
      const apiErrors = err.response?.data?.errors || {};
      const mapped: Record<string, string> = {};
      Object.keys(apiErrors).forEach((k) => { mapped[k] = apiErrors[k][0]; });
      setErrors(mapped);
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-8">
        <h1 className="text-2xl font-bold text-center mb-6">إنشاء حساب</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {field('username', 'اسم المستخدم')}
          {field('name', 'الاسم الكامل')}
          {field('email', 'البريد الإلكتروني', 'email')}
          {field('phone', 'رقم الهاتف (اختياري)', 'tel')}
          {field('password', 'كلمة المرور', 'password')}
          {field('password_confirmation', 'تأكيد كلمة المرور', 'password')}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'جارٍ الإنشاء...' : 'إنشاء الحساب'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm">
          <span className="text-gray-500">لديك حساب؟ </span>
          <Link to="/auth/login" className="text-blue-600 hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
