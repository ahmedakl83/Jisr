// ===== Core Types - منصة جسر =====

export interface Role {
  id: number;
  name: string;
  description?: string;
  icon: string;
  color: string;
}

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  status: 'نشط' | 'محظور' | 'قيد المراجعة';
  is_verified: boolean;
  avatar_url?: string;
  two_factor_confirmed_at?: string | null;
  language: string;
  timezone: string;
  currency: string;
  last_login_ip?: string;
  last_login_device?: string;
  gender?: string;
  birth_date?: string;
}

export interface Listing {
  id: number;
  user_id: number;
  title: string;
  description: string;
  price: number | null;
  image?: string;
  image_url?: string;
  city?: string;
  location: string;
  district?: string;
  category: string;
  status: 'قيد المراجعة' | 'نشط' | 'مرفوض';
  is_featured: boolean;
  created_at: string;
  user?: Pick<User, 'id' | 'name' | 'avatar_url' | 'is_verified'>;
}

export interface Place {
  id: number;
  user_id: number;
  name: string;
  description: string;
  address?: string;
  google_maps_url?: string;
  phone?: string;
  phones?: string[];
  fax?: string;
  emails?: string[];
  social_media?: string[];
  category: string;
  image?: string;
  image_url?: string;
  status: string;
  avg_rating: number;
  reviews_count: number;
  reviews?: PlaceReview[];
}

export interface News {
  id: number;
  title: string;
  description?: string;
  content?: string;
  source?: string;
  source_url?: string;
  image?: string;
  image_url?: string;
  status: 'مسودة' | 'منشور';
  published_at?: string;
  created_at: string;
}

export interface PlaceReview {
  id: number;
  place_id: number;
  user_id: number;
  rating: number;
  comment: string;
  created_at: string;
}

export interface NewsArticle {
  id: number;
  title: string;
  description: string;
  content?: string;
  source?: string;
  image?: string;
  category: string;
  status: string;
  created_at: string;
}

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
  sender?: Pick<User, 'id' | 'name' | 'avatar_url'>;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface ServiceRequest {
  id: number;
  user_id: number;
  service_type: string;
  description: string;
  status: 'قيد الانتظار' | 'قيد المعالجة' | 'مكتمل' | 'مرفوض';
  created_at: string;
}

export interface Verification {
  id: number;
  user_id: number;
  document_type: string;
  document_url: string;
  status: 'معلق' | 'مقبول' | 'مرفوض';
  rejection_reason?: string;
  created_at: string;
  user?: Pick<User, 'id' | 'name' | 'role'>;
}

// ===== API Response Types =====

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Stats {
  total_users: number;
  active_users: number;
  pending_verifications: number;
  active_listings: number;
  user_growth: string;
  listing_growth: string;
}

// ===== Form Types =====

export interface LoginForm {
  email: string;
  password: string;
  totp_code?: string;
}

export interface RegisterForm {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  role_id: number;
}

export interface ValidationErrors {
  [field: string]: string[];
}
