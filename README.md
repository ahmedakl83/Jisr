# منصة جسر (Jisr Platform)

منصة مجتمعية للجالية المصرية في تركيا — مبنية على Laravel 11 + React 18 + MySQL 8.

## المتطلبات

- Docker + Docker Compose

## خطوات التشغيل

```bash
# 1. نسخ ملفات البيئة
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. تشغيل الحاويات
docker compose up -d

# 3. تثبيت حزم Laravel
docker compose exec backend composer install

# 4. توليد مفتاح التطبيق
docker compose exec backend php artisan key:generate

# 5. تشغيل Migrations والـ Seeders
docker compose exec backend php artisan migrate --seed

# 6. ربط مجلد التخزين
docker compose exec backend php artisan storage:link
```

الواجهة الأمامية: http://localhost:5173  
الـ API: http://localhost:8000/api

## بيانات الدخول الافتراضية

| البريد الإلكتروني | كلمة المرور |
|---|---|
| admin@jisr.app | Admin@Jisr2024 |

## متغيرات البيئة الأساسية

### backend/.env

| المتغير | الوصف |
|---|---|
| `DB_DATABASE` | اسم قاعدة البيانات |
| `DB_USERNAME` | مستخدم MySQL |
| `DB_PASSWORD` | كلمة مرور MySQL |
| `REDIS_HOST` | عنوان Redis |
| `PUSHER_APP_ID` | معرف تطبيق Pusher |
| `PUSHER_APP_KEY` | مفتاح Pusher |
| `PUSHER_APP_SECRET` | سر Pusher |
| `MAIL_HOST` | خادم البريد |
| `MAIL_USERNAME` | مستخدم البريد |
| `MAIL_PASSWORD` | كلمة مرور البريد |

### frontend/.env

| المتغير | الوصف |
|---|---|
| `VITE_API_URL` | رابط الـ API (http://localhost:8000) |
| `VITE_PUSHER_APP_KEY` | مفتاح Pusher |
| `VITE_PUSHER_CLUSTER` | منطقة Pusher |

## تشغيل الاختبارات

```bash
# Backend
docker compose exec backend php artisan test --parallel

# Frontend
docker compose exec frontend npm run test
```
