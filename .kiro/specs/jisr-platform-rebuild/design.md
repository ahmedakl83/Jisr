# وثيقة التصميم التقني - منصة جسر (Jisr Platform Rebuild)

## نظرة عامة (Overview)

منصة "جسر" هي تطبيق ويب متكامل يهدف إلى ربط الجالية المصرية في تركيا. تُعاد كتابتها من الصفر بمعمارية حديثة تفصل بين الـ Frontend والـ Backend بشكل كامل.

### المكدس التقني (Tech Stack)

| الطبقة | التقنية |
|--------|---------|
| Frontend | React 18 + TypeScript + Tailwind CSS (SPA) |
| Backend | Laravel 11 (PHP 8.3) - REST API |
| Database | MySQL 8.0 |
| Real-time | Laravel Echo + Pusher |
| Cache | Redis 7 |
| Storage | Laravel Storage (local/S3) |
| Auth | Laravel Sanctum (API Tokens) |
| Queue | Laravel Queue + Redis |

### الأهداف التصميمية

- **الفصل الكامل**: Frontend SPA يتواصل مع Backend عبر REST API فقط
- **الأمان أولاً**: Sanctum tokens، bcrypt، Rate Limiting، CORS صارم
- **الأداء**: Redis Cache، DB Indexing، Pagination
- **RTL كامل**: واجهة عربية بالكامل مع دعم dir="rtl"
- **قابلية التوسع**: معمارية Service Layer تفصل منطق الأعمال عن Controllers

---

## المعمارية (Architecture)

### مخطط المعمارية العامة

```mermaid
graph TB
    subgraph Client["المتصفح (Browser)"]
        React["React SPA<br/>TypeScript + Tailwind"]
        Echo["Laravel Echo Client<br/>(Pusher JS)"]
    end

    subgraph Backend["Laravel 11 Backend"]
        API["REST API<br/>/api/*"]
        Auth["Sanctum Auth<br/>Middleware"]
        Controllers["API Controllers"]
        Services["Service Layer"]
        Jobs["Queue Jobs<br/>(Mail, SMS, Notifications)"]
        Events["Broadcast Events<br/>(Pusher)"]
    end

    subgraph Storage["التخزين"]
        MySQL["MySQL 8<br/>قاعدة البيانات"]
        Redis["Redis<br/>Cache + Queue + Sessions"]
        FileStorage["Laravel Storage<br/>(local / S3)"]
    end

    subgraph External["خدمات خارجية"]
        Pusher["Pusher<br/>Real-time"]
        Mailgun["Mailgun / SMTP<br/>البريد الإلكتروني"]
        Twilio["Twilio / SMS<br/>رسائل SMS"]
    end

    React -->|"HTTP + Bearer Token"| API
    Echo -->|"WebSocket"| Pusher
    API --> Auth
    Auth --> Controllers
    Controllers --> Services
    Services --> MySQL
    Services --> Redis
    Services --> FileStorage
    Services --> Jobs
    Jobs --> Mailgun
    Jobs --> Twilio
    Events --> Pusher
    Pusher --> Echo
```

### تدفق المصادقة (Auth Flow)

```mermaid
sequenceDiagram
    participant C as React Client
    participant A as Laravel API
    participant DB as MySQL
    participant Q as Queue (Redis)
    participant M as Mail/SMS

    C->>A: POST /api/auth/register
    A->>DB: إنشاء المستخدم (status=pending)
    A->>Q: إرسال OTP Job
    Q->>M: إرسال OTP بالبريد + SMS
    A-->>C: 201 {message: "تم الإرسال"}

    C->>A: POST /api/auth/verify-otp
    A->>DB: التحقق من OTP
    A->>DB: تفعيل الحساب
    A-->>C: 200 {token, user}

    C->>A: POST /api/auth/login
    A->>DB: التحقق من البيانات
    A->>DB: تسجيل IP + Device
    A-->>C: 200 {token, user}
```

### هيكل المشروع

```
jisr/
├── backend/                    # Laravel 11
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   │   ├── Auth/
│   │   │   │   │   ├── AuthController.php
│   │   │   │   │   ├── OtpController.php
│   │   │   │   │   └── TwoFactorController.php
│   │   │   │   ├── Admin/
│   │   │   │   │   ├── UserController.php
│   │   │   │   │   ├── VerificationController.php
│   │   │   │   │   ├── StatsController.php
│   │   │   │   │   └── RoleController.php
│   │   │   │   ├── ListingController.php
│   │   │   │   ├── PlaceController.php
│   │   │   │   ├── NewsController.php
│   │   │   │   ├── MessageController.php
│   │   │   │   ├── NotificationController.php
│   │   │   │   ├── ServiceRequestController.php
│   │   │   │   └── UploadController.php
│   │   │   ├── Middleware/
│   │   │   │   ├── AdminMiddleware.php
│   │   │   │   ├── VerifiedUserMiddleware.php
│   │   │   │   └── ActivityLogMiddleware.php
│   │   │   └── Requests/       # Form Request Validation
│   │   ├── Models/
│   │   │   ├── User.php
│   │   │   ├── Role.php
│   │   │   ├── Listing.php
│   │   │   ├── Place.php
│   │   │   ├── PlaceReview.php
│   │   │   ├── News.php
│   │   │   ├── Message.php
│   │   │   ├── Notification.php
│   │   │   ├── ServiceRequest.php
│   │   │   ├── Verification.php
│   │   │   ├── OtpCode.php
│   │   │   └── ActivityLog.php
│   │   ├── Services/
│   │   │   ├── AuthService.php
│   │   │   ├── OtpService.php
│   │   │   ├── TwoFactorService.php
│   │   │   ├── NotificationService.php
│   │   │   ├── StorageService.php
│   │   │   └── ActivityLogService.php
│   │   ├── Events/
│   │   │   ├── MessageSent.php
│   │   │   └── NotificationCreated.php
│   │   └── Jobs/
│   │       ├── SendOtpEmail.php
│   │       ├── SendOtpSms.php
│   │       └── SendNotificationEmail.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/api.php
│
├── frontend/                   # React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── marketplace/
│   │   │   ├── directory/
│   │   │   ├── chat/
│   │   │   ├── admin/
│   │   │   └── shared/
│   │   ├── pages/
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useApi.ts
│   │   │   └── useEcho.ts
│   │   ├── services/
│   │   │   ├── api.ts          # Axios instance
│   │   │   ├── auth.service.ts
│   │   │   └── echo.service.ts
│   │   ├── store/
│   │   │   └── authStore.ts    # Zustand
│   │   └── types/
│   │       └── index.ts
│   └── package.json
│
└── docker-compose.yml
```

---

## المكونات والواجهات (Components and Interfaces)

### Backend: API Endpoints

#### Auth Endpoints

| Method | Endpoint | Auth | الوصف |
|--------|----------|------|-------|
| POST | `/api/auth/register` | - | تسجيل مستخدم جديد |
| POST | `/api/auth/login` | - | تسجيل الدخول |
| POST | `/api/auth/logout` | Bearer | تسجيل الخروج |
| POST | `/api/auth/verify-otp` | - | التحقق من OTP |
| POST | `/api/auth/resend-otp` | - | إعادة إرسال OTP |
| POST | `/api/auth/forgot-password` | - | طلب إعادة تعيين كلمة المرور |
| POST | `/api/auth/reset-password` | - | إعادة تعيين كلمة المرور |
| POST | `/api/auth/change-password` | Bearer | تغيير كلمة المرور |
| GET | `/api/auth/2fa/setup` | Bearer | إعداد 2FA (QR Code) |
| POST | `/api/auth/2fa/confirm` | Bearer | تأكيد تفعيل 2FA |
| POST | `/api/auth/2fa/disable` | Bearer | تعطيل 2FA |
| GET | `/api/auth/me` | Bearer | بيانات المستخدم الحالي |

#### Admin Endpoints

| Method | Endpoint | Auth | الوصف |
|--------|----------|------|-------|
| GET | `/api/admin/users` | Admin | قائمة المستخدمين مع فلاتر |
| POST | `/api/admin/users` | Admin | إنشاء مستخدم |
| PUT | `/api/admin/users/{id}` | Admin | تعديل مستخدم |
| DELETE | `/api/admin/users/{id}` | Admin | حذف مستخدم |
| GET | `/api/admin/stats` | Admin | إحصائيات لوحة التحكم |
| GET | `/api/admin/stats/growth` | Admin | إحصائيات النمو |
| GET | `/api/admin/verifications` | Admin | طلبات التوثيق |
| PUT | `/api/admin/verifications/{id}` | Admin | قبول/رفض توثيق |
| GET | `/api/admin/roles` | Admin | قائمة الأدوار |
| POST | `/api/admin/roles` | Admin | إنشاء دور |
| PUT | `/api/admin/roles/{id}` | Admin | تعديل دور |
| DELETE | `/api/admin/roles/{id}` | Admin | حذف دور |
| POST | `/api/admin/news` | Admin | إنشاء خبر |
| PUT | `/api/admin/news/{id}` | Admin | تعديل خبر |
| DELETE | `/api/admin/news/{id}` | Admin | حذف خبر |
| PUT | `/api/admin/listings/{id}/approve` | Admin | قبول إعلان |
| PUT | `/api/admin/listings/{id}/reject` | Admin | رفض إعلان |
| PUT | `/api/admin/listings/{id}/feature` | Admin | تمييز إعلان |
| GET | `/api/admin/service-requests` | Admin | طلبات الخدمات |
| PUT | `/api/admin/service-requests/{id}` | Admin | تحديث حالة طلب |

#### Public/User Endpoints

| Method | Endpoint | Auth | الوصف |
|--------|----------|------|-------|
| GET | `/api/listings` | - | قائمة الإعلانات النشطة |
| POST | `/api/listings` | Bearer+Verified | نشر إعلان |
| PUT | `/api/listings/{id}` | Bearer+Owner | تعديل إعلان |
| DELETE | `/api/listings/{id}` | Bearer+Owner | حذف إعلان |
| GET | `/api/places` | - | قائمة الأماكن |
| POST | `/api/places` | Bearer+Verified | إضافة مكان |
| POST | `/api/places/{id}/reviews` | Bearer+Verified | إضافة تقييم |
| GET | `/api/news` | - | قائمة الأخبار |
| GET | `/api/messages/{userId}` | Bearer | سجل المحادثة |
| POST | `/api/messages` | Bearer | إرسال رسالة |
| GET | `/api/notifications` | Bearer | قائمة الإشعارات |
| PUT | `/api/notifications/{id}/read` | Bearer | تعليم إشعار كمقروء |
| PUT | `/api/notifications/read-all` | Bearer | تعليم الكل كمقروء |
| POST | `/api/verifications` | Bearer | رفع طلب توثيق |
| POST | `/api/service-requests` | Bearer+Verified | تقديم طلب خدمة |
| POST | `/api/upload` | Bearer | رفع ملف |

### نماذج الاستجابة (Response Schemas)

#### استجابة تسجيل الدخول الناجح
```json
{
  "token": "1|abc123...",
  "user": {
    "id": 1,
    "name": "أحمد محمد",
    "username": "ahmed_m",
    "email": "ahmed@example.com",
    "phone": "+201234567890",
    "role": { "id": 1, "name": "طالب", "icon": "GraduationCap", "color": "text-blue-500" },
    "status": "نشط",
    "is_verified": true,
    "two_factor_confirmed_at": null,
    "avatar_url": "https://...",
    "language": "ar",
    "timezone": "tr",
    "currency": "try"
  }
}
```

#### استجابة خطأ موحدة
```json
{
  "message": "رسالة الخطأ بالعربية",
  "errors": {
    "email": ["البريد الإلكتروني مستخدم مسبقاً"]
  }
}
```

### Frontend: Service Layer

```typescript
// src/services/api.ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Accept': 'application/json', 'Accept-Language': 'ar' }
});

// Interceptor: إضافة Bearer token تلقائياً
api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: معالجة انتهاء الجلسة
api.interceptors.response.use(null, error => {
  if (error.response?.status === 401) {
    useAuthStore.getState().logout();
    window.location.href = '/login';
  }
  return Promise.reject(error);
});
```

### Real-time: Laravel Echo Setup

```typescript
// src/services/echo.service.ts
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

export const echo = new Echo({
  broadcaster: 'pusher',
  key: import.meta.env.VITE_PUSHER_KEY,
  cluster: import.meta.env.VITE_PUSHER_CLUSTER,
  forceTLS: true,
  authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
  auth: {
    headers: { Authorization: `Bearer ${token}` }
  }
});

// الاشتراك في قناة خاصة للإشعارات
echo.private(`App.Models.User.${userId}`)
  .notification(notification => {
    // معالجة الإشعار الوارد
  });

// الاشتراك في قناة الدردشة
echo.private(`chat.${roomId}`)
  .listen('MessageSent', (e) => {
    // معالجة الرسالة الواردة
  });
```

---

## نماذج البيانات (Data Models)

### مخطط قاعدة البيانات (ERD)

```mermaid
erDiagram
    users {
        bigint id PK
        string username UK
        string name
        string email UK
        string phone
        string password
        bigint role_id FK
        enum status "نشط|محظور|قيد المراجعة"
        boolean is_verified
        timestamp email_verified_at
        string avatar_url
        string two_factor_secret
        json two_factor_recovery_codes
        timestamp two_factor_confirmed_at
        string last_login_ip
        string last_login_device
        enum gender "ذكر|أنثى"
        date birth_date
        string language
        string timezone
        string currency
        timestamps created_at_updated_at
    }

    roles {
        bigint id PK
        string name UK
        string icon
        string color
        timestamps created_at_updated_at
    }

    listings {
        bigint id PK
        bigint user_id FK
        string title
        text description
        string price
        string image
        string location
        string district
        enum category "سكن|وظائف|أثاث|سيارات"
        enum status "قيد المراجعة|نشط|مرفوض"
        boolean is_featured
        timestamps created_at_updated_at
    }

    places {
        bigint id PK
        bigint user_id FK
        string name
        text description
        string address
        string phone
        enum category "حكومي|مطاعم|صحة|تعليم|عقارات|سياحة"
        string image
        enum status "قيد المراجعة|نشط"
        decimal avg_rating
        int reviews_count
        timestamps created_at_updated_at
    }

    place_reviews {
        bigint id PK
        bigint place_id FK
        bigint user_id FK
        tinyint rating
        text comment
        timestamps created_at_updated_at
    }

    news {
        bigint id PK
        string title
        text description
        string image
        enum category "قانوني|فعاليات|تعليم|استثمار|تنبيه|عام"
        enum status "منشور|مسودة"
        timestamps created_at_updated_at
    }

    messages {
        bigint id PK
        bigint sender_id FK
        bigint receiver_id FK
        text content
        boolean is_read
        timestamps created_at_updated_at
    }

    notifications {
        bigint id PK
        bigint user_id FK
        string type
        string title
        text body
        json data
        boolean is_read
        timestamps created_at_updated_at
    }

    service_requests {
        bigint id PK
        bigint user_id FK
        string service_type
        text description
        enum status "قيد الانتظار|قيد المعالجة|مكتمل|مرفوض"
        timestamps created_at_updated_at
    }

    verifications {
        bigint id PK
        bigint user_id FK
        string document_type
        string document_url
        enum status "معلق|مقبول|مرفوض"
        text rejection_reason
        timestamps created_at_updated_at
    }

    otp_codes {
        bigint id PK
        bigint user_id FK
        string code
        enum type "email|sms"
        timestamp expires_at
        timestamp used_at
        timestamp created_at
    }

    activity_logs {
        bigint id PK
        bigint user_id FK
        string action
        string ip_address
        string user_agent
        timestamp created_at
    }

    users ||--o{ listings : "ينشر"
    users ||--o{ place_reviews : "يكتب"
    users ||--o{ messages : "يرسل"
    users ||--o{ notifications : "يستقبل"
    users ||--o{ verifications : "يقدم"
    users ||--o{ otp_codes : "يملك"
    users ||--o{ activity_logs : "يسجل"
    users ||--o{ service_requests : "يطلب"
    users }o--|| roles : "له دور"
    places ||--o{ place_reviews : "له تقييمات"
```

### Laravel Models الرئيسية

#### User Model
```php
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, TwoFactorAuthenticatable;

    protected $fillable = [
        'username', 'name', 'email', 'phone', 'password',
        'role_id', 'status', 'is_verified', 'avatar_url',
        'gender', 'birth_date', 'language', 'timezone', 'currency',
        'last_login_ip', 'last_login_device'
    ];

    protected $hidden = ['password', 'two_factor_secret', 'two_factor_recovery_codes'];

    protected $casts = [
        'is_verified' => 'boolean',
        'email_verified_at' => 'datetime',
        'two_factor_confirmed_at' => 'datetime',
        'two_factor_recovery_codes' => 'array',
    ];

    public function role(): BelongsTo { return $this->belongsTo(Role::class); }
    public function listings(): HasMany { return $this->hasMany(Listing::class); }
    public function notifications(): HasMany { return $this->hasMany(Notification::class); }
    public function isAdmin(): bool { return $this->role?->name === 'مدير النظام'; }
}
```

#### Listing Model
```php
class Listing extends Model
{
    protected $fillable = [
        'user_id', 'title', 'description', 'price',
        'image', 'location', 'district', 'category', 'status', 'is_featured'
    ];

    protected $casts = ['is_featured' => 'boolean'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }

    public function scopeActive($query) { return $query->where('status', 'نشط'); }
    public function scopeFeatured($query) { return $query->where('is_featured', true); }
}
```

### Database Indexes (للأداء)

```sql
-- users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_role_id ON users(role_id);

-- listings
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_user_id ON listings(user_id);
CREATE INDEX idx_listings_is_featured ON listings(is_featured);

-- messages
CREATE INDEX idx_messages_sender_receiver ON messages(sender_id, receiver_id);

-- notifications
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- activity_logs
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);
```

### Frontend TypeScript Types

```typescript
// src/types/index.ts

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
}

export interface Role {
  id: number;
  name: string;
  icon: string;
  color: string;
}

export interface Listing {
  id: number;
  user_id: number;
  title: string;
  description: string;
  price: string;
  image?: string;
  location: string;
  district?: string;
  category: 'سكن' | 'وظائف' | 'أثاث' | 'سيارات';
  status: 'قيد المراجعة' | 'نشط' | 'مرفوض';
  is_featured: boolean;
  created_at: string;
  user?: Pick<User, 'id' | 'name' | 'avatar_url' | 'is_verified'>;
}

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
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
```

---

## خصائص الصحة (Correctness Properties)

*الخاصية هي سلوك أو شرط يجب أن يصدق على جميع حالات التنفيذ الصحيحة للنظام — وهي جسر بين المتطلبات المكتوبة بلغة بشرية والضمانات القابلة للتحقق آلياً.*

### الخاصية 1: التسجيل الصحيح ينتج token صالح

*لأي* مجموعة من بيانات التسجيل الصحيحة (اسم، بريد إلكتروني فريد، كلمة مرور تستوفي المتطلبات، رقم هاتف)، يجب أن يعيد النظام token صالحاً وأن يُنشأ المستخدم في قاعدة البيانات بحالة "قيد المراجعة".

**Validates: Requirements 1.1**

---

### الخاصية 2: رفض البريد الإلكتروني المكرر

*لأي* بريد إلكتروني مسجل مسبقاً في النظام، يجب أن يرفض النظام أي محاولة تسجيل جديدة بنفس البريد ويعيد رسالة خطأ تحدد الحقل المكرر.

**Validates: Requirements 1.2**

---

### الخاصية 3: كلمات المرور الضعيفة مرفوضة

*لأي* كلمة مرور لا تستوفي المتطلبات (أقل من 8 أحرف، أو لا تحتوي على حرف كبير ورقم)، يجب أن يرفض النظام طلب التسجيل ويعيد قائمة بمتطلبات كلمة المرور.

**Validates: Requirements 1.7**

---

### الخاصية 4: كلمات المرور مشفرة في قاعدة البيانات

*لأي* مستخدم مسجل في النظام، يجب أن تكون كلمة المرور المخزنة في قاعدة البيانات مشفرة بـ bcrypt (تبدأ بـ `$2y$`) ولا تساوي النص الأصلي. وكذلك رموز OTP يجب أن تكون مشفرة وليست نصاً صريحاً.

**Validates: Requirements 1.8, 2.7**

---

### الخاصية 5: تسجيل الخروج يبطل الـ Token (Round-Trip)

*لأي* مستخدم مسجل الدخول، بعد تسجيل الخروج يجب أن يرفض النظام أي طلب يستخدم نفس الـ token السابق ويعيد HTTP 401.

**Validates: Requirements 1.5**

---

### الخاصية 6: تسجيل بيانات الجهاز عند الدخول

*لأي* عملية تسجيل دخول ناجحة، يجب أن يُسجَّل عنوان IP وبيانات الجهاز (User-Agent) في حقلي `last_login_ip` و`last_login_device` للمستخدم.

**Validates: Requirements 1.9**

---

### الخاصية 7: التحقق من OTP يفعّل الحساب (Round-Trip)

*لأي* مستخدم جديد، بعد إرسال رمز OTP الصحيح خلال مدة الصلاحية، يجب أن يتغير `email_verified_at` من null إلى قيمة صحيحة وأن يُسمح للمستخدم بتسجيل الدخول.

**Validates: Requirements 2.3**

---

### الخاصية 8: إعادة تعيين كلمة المرور تبطل الـ Tokens (Round-Trip)

*لأي* مستخدم يستخدم رابط إعادة تعيين صالحاً، بعد تغيير كلمة المرور يجب أن تفشل محاولة تسجيل الدخول بكلمة المرور القديمة، وأن تنجح بكلمة المرور الجديدة.

**Validates: Requirements 3.3**

---

### الخاصية 9: رابط إعادة التعيين يُستخدم مرة واحدة فقط (Idempotence)

*لأي* رابط إعادة تعيين كلمة مرور، بعد استخدامه مرة واحدة يجب أن يرفض النظام أي محاولة استخدام لاحقة لنفس الرابط.

**Validates: Requirements 3.4**

---

### الخاصية 10: الرموز الاحتياطية لـ 2FA تُستخدم مرة واحدة (Idempotence)

*لأي* رمز احتياطي لـ 2FA، بعد استخدامه لتسجيل الدخول يجب أن يُبطَل ولا يُقبَل في أي محاولة دخول لاحقة.

**Validates: Requirements 4.5**

---

### الخاصية 11: تغيير كلمة المرور يُحدّث بيانات الدخول (Round-Trip)

*لأي* مستخدم يغير كلمة مروره بنجاح، يجب أن تنجح محاولة تسجيل الدخول بكلمة المرور الجديدة وتفشل بكلمة المرور القديمة.

**Validates: Requirements 5.1**

---

### الخاصية 12: حماية endpoints الـ Admin من غير المدراء

*لأي* مستخدم ليس بدور "مدير النظام"، يجب أن يعيد النظام HTTP 403 عند محاولة الوصول إلى أي endpoint يبدأ بـ `/api/admin/`.

**Validates: Requirements 6.2**

---

### الخاصية 13: منع حذف الأدوار المستخدمة

*لأي* دور يملكه مستخدم واحد أو أكثر، يجب أن يرفض النظام طلب حذف هذا الدور ويعيد رسالة تحدد عدد المستخدمين المتأثرين.

**Validates: Requirements 6.4**

---

### الخاصية 14: طلبات التوثيق تُنشأ بحالة "معلق"

*لأي* ملف وثيقة صحيح (JPG/PNG/PDF بحجم ≤ 5MB)، يجب أن يُنشأ طلب التوثيق في قاعدة البيانات بحالة "معلق".

**Validates: Requirements 7.1**

---

### الخاصية 15: رفض الملفات غير المدعومة أو الكبيرة

*لأي* ملف يتجاوز 5MB أو بصيغة غير مدعومة (exe, php, js, sh, وغيرها)، يجب أن يرفض النظام الرفع ويعيد رسالة خطأ واضحة.

**Validates: Requirements 7.2, 8.4**

---

### الخاصية 16: قبول التوثيق يُحدّث المستخدم ذرياً

*لأي* طلب توثيق مقبول، يجب أن يتغير كلاً من `status` الطلب إلى "مقبول" و`is_verified` للمستخدم إلى `true` في نفس العملية — إما كلاهما أو لا شيء.

**Validates: Requirements 7.3**

---

### الخاصية 17: رفع الملفات يعيد URL فريداً (Round-Trip)

*لأي* ملف صورة صحيح مرفوع، يجب أن يعيد النظام URL يمكن الوصول إليه، وأن يكون URL كل ملف فريداً حتى لو كان الملف نفسه مرفوعاً مرتين.

**Validates: Requirements 8.1, 8.2**

---

### الخاصية 18: حماية الموارد من الوصول غير المصرح

*لأي* مستخدم يحاول الوصول إلى بيانات مستخدم آخر (عبر تعديل الـ ID)، يجب أن يعيد النظام HTTP 403 ما لم يكن المستخدم مديراً.

**Validates: Requirements 9.8**

---

### الخاصية 19: الإعلانات الجديدة تُنشأ بحالة "قيد المراجعة"

*لأي* بيانات إعلان صحيحة مرسلة من مستخدم موثق، يجب أن يُنشأ الإعلان بحالة "قيد المراجعة" وليس "نشط".

**Validates: Requirements 10.1**

---

### الخاصية 20: قائمة الإعلانات العامة تحتوي فقط على الإعلانات النشطة

*لأي* طلب لقائمة الإعلانات من Guest أو User، يجب أن تحتوي الاستجابة فقط على إعلانات بحالة "نشط" — لا إعلانات "قيد المراجعة" أو "مرفوض".

**Validates: Requirements 10.3**

---

### الخاصية 21: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير

*لأي* مجموعة من معايير الفلترة (التصنيف، الموقع، نطاق السعر)، يجب أن تحتوي جميع نتائج البحث على قيم تطابق جميع المعايير المحددة في نفس الوقت.

**Validates: Requirements 10.4**

---

### الخاصية 22: منع حذف إعلانات الآخرين

*لأي* مستخدم يحاول حذف إعلان لا يملكه، يجب أن يعيد النظام HTTP 403 ما لم يكن المستخدم مديراً.

**Validates: Requirements 10.9**

---

### الخاصية 23: التقييم المتوسط يُحسب بشكل صحيح

*لأي* مكان في الدليل، يجب أن يساوي `avg_rating` المتوسط الحسابي الصحيح لجميع التقييمات المرتبطة به.

**Validates: Requirements 11.4**

---

### الخاصية 24: منع التقييم المكرر (Idempotence)

*لأي* مستخدم قيّم مكاناً بالفعل، يجب أن يرفض النظام أي محاولة تقييم لاحقة لنفس المكان من نفس المستخدم.

**Validates: Requirements 11.5**

---

### الخاصية 25: الرسائل تُحفظ في قاعدة البيانات

*لأي* رسالة مرسلة بين مستخدمين، يجب أن تُحفظ في قاعدة البيانات ويمكن استرجاعها عند طلب سجل المحادثة.

**Validates: Requirements 13.4**

---

### الخاصية 26: الأحداث تُنشئ إشعارات

*لأي* حدث يخص مستخدماً (قبول إعلان، رفض توثيق، رسالة جديدة)، يجب أن يُنشأ إشعار مرتبط بذلك المستخدم في قاعدة البيانات.

**Validates: Requirements 14.1**

---

### الخاصية 27: تعليم الكل كمقروء يُصفّر الإشعارات غير المقروءة

*لأي* مستخدم لديه إشعارات غير مقروءة، بعد طلب "تعليم الكل كمقروء" يجب أن يكون عدد الإشعارات غير المقروءة صفراً.

**Validates: Requirements 14.4**

---

### الخاصية 28: إحصائيات لوحة التحكم تعكس البيانات الفعلية

*لأي* حالة لقاعدة البيانات، يجب أن تعكس إحصائيات لوحة التحكم (إجمالي المستخدمين، المستخدمون النشطون، طلبات التوثيق المعلقة) الأعداد الفعلية في قاعدة البيانات.

**Validates: Requirements 16.1**

---

### الخاصية 29: حظر المستخدم يبطل جميع tokens النشطة

*لأي* مستخدم محظور، يجب أن يرفض النظام جميع الطلبات التي تستخدم tokens صادرة قبل الحظر ويعيد HTTP 401.

**Validates: Requirements 17.3**

---

### الخاصية 30: وقت استجابة طلبات القراءة

*لأي* طلب GET في ظروف الحمل الاعتيادي، يجب أن يكون وقت الاستجابة أقل من 500 ميلي ثانية.

**Validates: Requirements 20.1**

---

## معالجة الأخطاء (Error Handling)

### استراتيجية موحدة لمعالجة الأخطاء

#### Backend: Laravel Exception Handler

```php
// app/Exceptions/Handler.php
public function render($request, Throwable $e): Response
{
    if ($request->expectsJson()) {
        return match(true) {
            $e instanceof ValidationException => response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors' => $e->errors()
            ], 422),

            $e instanceof AuthenticationException => response()->json([
                'message' => 'يجب تسجيل الدخول أولاً'
            ], 401),

            $e instanceof AuthorizationException => response()->json([
                'message' => 'ليس لديك صلاحية للقيام بهذا الإجراء'
            ], 403),

            $e instanceof ModelNotFoundException => response()->json([
                'message' => 'العنصر المطلوب غير موجود'
            ], 404),

            $e instanceof ThrottleRequestsException => response()->json([
                'message' => 'تجاوزت الحد المسموح من الطلبات. يرجى الانتظار قبل المحاولة مجدداً'
            ], 429),

            default => response()->json([
                'message' => 'حدث خطأ داخلي في الخادم'
            ], 500)
        };
    }
    return parent::render($request, $e);
}
```

### جدول رموز HTTP المستخدمة

| الرمز | الحالة | الاستخدام |
|-------|--------|-----------|
| 200 | OK | طلب ناجح |
| 201 | Created | إنشاء ناجح |
| 204 | No Content | حذف ناجح |
| 400 | Bad Request | بيانات مفقودة أو غير صحيحة |
| 401 | Unauthorized | token غير صالح أو منتهي |
| 403 | Forbidden | صلاحيات غير كافية |
| 404 | Not Found | المورد غير موجود |
| 409 | Conflict | تعارض (بريد مكرر، تقييم مكرر) |
| 422 | Unprocessable Entity | فشل التحقق من البيانات |
| 429 | Too Many Requests | تجاوز Rate Limit |
| 500 | Internal Server Error | خطأ داخلي |

### Frontend: معالجة الأخطاء

```typescript
// src/hooks/useApi.ts
export function useApi() {
  const handleError = (error: AxiosError) => {
    const message = error.response?.data?.message || 'حدث خطأ غير متوقع';
    
    switch (error.response?.status) {
      case 401:
        // إعادة التوجيه لصفحة الدخول
        break;
      case 403:
        toast.error('ليس لديك صلاحية لهذا الإجراء');
        break;
      case 422:
        // عرض أخطاء التحقق بجانب الحقول
        return error.response.data.errors;
      case 429:
        toast.error('يرجى الانتظار قبل المحاولة مجدداً');
        break;
      default:
        toast.error(message);
    }
  };
  
  return { handleError };
}
```

### سيناريوهات الأخطاء الحرجة

| السيناريو | السلوك المتوقع |
|-----------|----------------|
| انتهاء صلاحية الـ token أثناء الجلسة | تجديد تلقائي أو إعادة توجيه لصفحة الدخول |
| فشل الاتصال بـ Pusher | الرجوع لـ polling كل 30 ثانية |
| فشل رفع الملف | عرض رسالة خطأ مع إمكانية إعادة المحاولة |
| فشل إرسال OTP | السماح بإعادة الإرسال بعد 60 ثانية |
| خطأ في قاعدة البيانات | تسجيل الخطأ في logs وإعادة HTTP 500 |
| انتهاء صلاحية رابط إعادة التعيين | عرض رسالة واضحة مع رابط لطلب رابط جديد |

---

## استراتيجية الاختبار (Testing Strategy)

### نهج الاختبار المزدوج

تعتمد المنصة على نهجين تكامليين:

1. **اختبارات الوحدة والتكامل (Unit/Integration Tests)**: للتحقق من أمثلة محددة وحالات الحافة وشروط الخطأ
2. **اختبارات الخصائص (Property-Based Tests)**: للتحقق من الخصائص العامة عبر مدخلات عشوائية متعددة

### اختبارات الخصائص (Property-Based Testing)

**المكتبة المستخدمة**: [Pest PHP](https://pestphp.com/) مع إضافة [pest-plugin-faker](https://github.com/pestphp/pest-plugin-faker) للـ Backend، و[fast-check](https://fast-check.io/) للـ Frontend.

**الإعداد**: كل اختبار خاصية يُنفَّذ بحد أدنى **100 تكرار** مع مدخلات عشوائية مختلفة.

**تنسيق التعليق التعريفي**:
```
// Feature: jisr-platform-rebuild, Property {رقم}: {نص الخاصية}
```

#### أمثلة على اختبارات الخصائص (Backend - Pest PHP)

```php
// Feature: jisr-platform-rebuild, Property 3: كلمات المرور الضعيفة مرفوضة
it('rejects weak passwords', function () {
    $weakPasswords = [
        fake()->lexify('???????'),           // أقل من 8 أحرف
        fake()->numerify('########'),         // أرقام فقط
        strtolower(fake()->lexify('????????')), // بدون حرف كبير
    ];

    foreach ($weakPasswords as $password) {
        $response = $this->postJson('/api/auth/register', [
            'name' => fake()->name(),
            'username' => fake()->userName(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'password' => $password,
            'password_confirmation' => $password,
            'role_id' => 1,
        ]);
        $response->assertStatus(422);
    }
})->repeat(100);

// Feature: jisr-platform-rebuild, Property 20: قائمة الإعلانات العامة تحتوي فقط على الإعلانات النشطة
it('only returns active listings', function () {
    Listing::factory()->count(fake()->numberBetween(1, 5))->create(['status' => 'نشط']);
    Listing::factory()->count(fake()->numberBetween(1, 3))->create(['status' => 'قيد المراجعة']);
    Listing::factory()->count(fake()->numberBetween(1, 3))->create(['status' => 'مرفوض']);

    $response = $this->getJson('/api/listings');
    $response->assertStatus(200);

    collect($response->json('data'))->each(function ($listing) {
        expect($listing['status'])->toBe('نشط');
    });
})->repeat(100);

// Feature: jisr-platform-rebuild, Property 4: كلمات المرور مشفرة في قاعدة البيانات
it('stores passwords as bcrypt hashes', function () {
    $password = fake()->password(8) . 'A1';
    $user = User::factory()->create(['password' => Hash::make($password)]);

    expect($user->password)->not->toBe($password);
    expect(Str::startsWith($user->password, '$2y$'))->toBeTrue();
    expect(Hash::check($password, $user->password))->toBeTrue();
})->repeat(100);
```

#### أمثلة على اختبارات الخصائص (Frontend - fast-check)

```typescript
// Feature: jisr-platform-rebuild, Property 21: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير
import fc from 'fast-check';

test('filtering returns only matching results', () => {
  fc.assert(
    fc.property(
      fc.array(fc.record({
        category: fc.constantFrom('سكن', 'وظائف', 'أثاث', 'سيارات'),
        location: fc.constantFrom('إسطنبول', 'أنقرة', 'مرسين'),
        price: fc.integer({ min: 0, max: 100000 }),
        status: fc.constant('نشط'),
      }), { minLength: 1 }),
      fc.constantFrom('سكن', 'وظائف', 'أثاث', 'سيارات'),
      (listings, filterCategory) => {
        const filtered = filterListings(listings, { category: filterCategory });
        return filtered.every(l => l.category === filterCategory);
      }
    ),
    { numRuns: 100 }
  );
});
```

### اختبارات الوحدة (Unit Tests)

تركز اختبارات الوحدة على:
- أمثلة محددة تُظهر السلوك الصحيح
- نقاط التكامل بين المكونات
- حالات الحافة وشروط الخطأ

```php
// مثال: اختبار حالة الحافة - انتهاء صلاحية OTP
it('rejects expired OTP', function () {
    $user = User::factory()->create();
    $otp = OtpCode::factory()->create([
        'user_id' => $user->id,
        'expires_at' => now()->subMinutes(11), // منتهي الصلاحية
    ]);

    $response = $this->postJson('/api/auth/verify-otp', [
        'email' => $user->email,
        'code' => '123456',
    ]);

    $response->assertStatus(422)
             ->assertJsonFragment(['message' => 'انتهت صلاحية رمز التحقق']);
});

// مثال: اختبار حالة الحافة - رابط إعادة التعيين يُستخدم مرة واحدة
it('rejects already used password reset token', function () {
    $user = User::factory()->create();
    $token = Password::createToken($user);

    // الاستخدام الأول - يجب أن ينجح
    $this->postJson('/api/auth/reset-password', [
        'token' => $token,
        'email' => $user->email,
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])->assertStatus(200);

    // الاستخدام الثاني - يجب أن يفشل
    $this->postJson('/api/auth/reset-password', [
        'token' => $token,
        'email' => $user->email,
        'password' => 'AnotherPassword123',
        'password_confirmation' => 'AnotherPassword123',
    ])->assertStatus(422);
});
```

### تغطية الاختبارات المستهدفة

| الطبقة | الأداة | الهدف |
|--------|--------|-------|
| Backend Unit | Pest PHP | 80%+ تغطية للـ Services |
| Backend Feature | Pest PHP | جميع الـ API endpoints |
| Backend Property | Pest + Faker | 30 خاصية × 100 تكرار |
| Frontend Unit | Vitest + Testing Library | المكونات الرئيسية |
| Frontend Property | fast-check | منطق الفلترة والتحقق |
| E2E | Playwright | المسارات الحرجة (تسجيل، دخول، نشر إعلان) |

### بيئة الاختبار

```bash
# Backend
php artisan test --parallel
php artisan test --coverage --min=80

# Frontend
vitest --run
vitest --run --coverage
```

---

## قرارات التصميم الرئيسية

### 1. Laravel Sanctum بدلاً من JWT مخصص
**القرار**: استخدام Laravel Sanctum لإدارة الـ API tokens.
**السبب**: Sanctum مدمج في Laravel، يدعم token revocation بشكل أصلي، ويتكامل مع middleware بسهولة. يُلبي متطلبات إبطال الـ tokens عند تسجيل الخروج والحظر.

### 2. Service Layer منفصل عن Controllers
**القرار**: كل Controller يستدعي Service مقابل، لا يحتوي على منطق أعمال مباشر.
**السبب**: قابلية الاختبار (يمكن اختبار الـ Services بمعزل)، وإعادة الاستخدام (نفس الـ Service يُستخدم من Controller ومن Job).

### 3. Redis للـ Cache والـ Queue
**القرار**: استخدام Redis لكلا الغرضين.
**السبب**: تقليل عدد الخدمات المطلوبة، وأداء عالٍ لكلا الاستخدامين.

### 4. Zustand للـ State Management في Frontend
**القرار**: Zustand بدلاً من Redux.
**السبب**: أبسط وأخف، يكفي لحجم هذا المشروع، ويدعم persistence بسهولة.

### 5. Atomic Transactions للعمليات الحرجة
**القرار**: استخدام `DB::transaction()` لعمليات قبول التوثيق وحذف المستخدم.
**السبب**: ضمان اتساق البيانات — إما تنجح جميع التحديثات أو لا شيء.
