import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '../types';

interface AuthState {
  token: string | null;
  user: User | null;
  adminViewMode: boolean;
  _hasHydrated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  toggleAdminViewMode: () => void;
  setAdminViewMode: (mode: boolean) => void;
  setHasHydrated: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      adminViewMode: true,
      _hasHydrated: false,

      login: (token, user) => {
        set({ token, user, adminViewMode: user.role.name === 'مدير النظام' });
      },

      logout: () => {
        set({ token: null, user: null, adminViewMode: false });
      },

      setUser: (user) => {
        set({ user });
      },

      toggleAdminViewMode: () => {
        set((state) => ({ adminViewMode: !state.adminViewMode }));
      },

      setAdminViewMode: (mode) => {
        set({ adminViewMode: mode });
      },

      setHasHydrated: (v) => {
        set({ _hasHydrated: v });
      },
    }),
    {
      name: 'jisr-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user, adminViewMode: state.adminViewMode }),
      onRehydrateStorage: () => (state) => {
        // يُستدعى بعد اكتمال تحميل البيانات من localStorage
        if (state) state.setHasHydrated(true);
      },
    }
  )
);
