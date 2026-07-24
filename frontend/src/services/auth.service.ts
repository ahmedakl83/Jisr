import api from './api';
import type { User } from '../types';

export interface LoginResponse {
  token?: string;
  user?: User;
  requires_2fa?: boolean;
  user_id?: number;
  message: string;
}

export const authService = {
  register: (data: { username: string; name: string; email: string; phone?: string; password: string; password_confirmation: string }) =>
    api.post<{ message: string; user: Partial<User> }>('/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<LoginResponse>('/login', data),

  logout: () =>
    api.post<{ message: string }>('/logout'),

  me: () =>
    api.get<{ user: User }>('/me'),

  verifyOtp: (data: { email: string; code: string; type?: string }) =>
    api.post<{ message: string; token: string; user: User }>('/otp/verify', data),

  resendOtp: (data: { email: string; type?: string }) =>
    api.post<{ message: string }>('/otp/resend', data),

  twoFactorChallenge: (data: { user_id: number; code: string }) =>
    api.post<{ message: string; token: string; user: User }>('/2fa/challenge', data),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/forgot-password', { email }),

  resetPassword: (data: { token: string; email: string; password: string; password_confirmation: string }) =>
    api.post<{ message: string }>('/reset-password', data),

  changePassword: (data: { current_password: string; password: string; password_confirmation: string }) =>
    api.post<{ message: string }>('/change-password', data),
};
