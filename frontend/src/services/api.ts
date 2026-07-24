import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001/api',
  headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
  withCredentials: false,
});

// أضف التوكن تلقائياً لكل طلب
api.interceptors.request.use((config) => {
  // Zustand persist يحفظ البيانات تحت مفتاح 'jisr-auth'
  try {
    const stored = localStorage.getItem('jisr-auth');
    if (stored) {
      const { state } = JSON.parse(stored);
      if (state?.token) config.headers.Authorization = `Bearer ${state.token}`;
    }
  } catch {}
  return config;
});

// معالجة انتهاء الجلسة
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
