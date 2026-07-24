import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { token, user, login, logout, setUser } = useAuthStore();

  return {
    token,
    user,
    isAuthenticated: !!token,
    isAdmin: user?.role?.name === 'مدير النظام',
    isVerified: user?.is_verified ?? false,
    login,
    logout,
    setUser,
  };
}
