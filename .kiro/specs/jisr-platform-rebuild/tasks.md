# خطة التنفيذ: منصة جسر (Jisr Platform Rebuild)

## نظرة عامة

بناء منصة جسر من الصفر بمعمارية Laravel 11 (Backend API) + React 18 + TypeScript (Frontend SPA)، مع MySQL وRedis وPusher. يتم التنفيذ على مراحل متسلسلة تبدأ بالبنية التحتية وتنتهي بالميزات المتقدمة.

## المهام

- [x] 1. إعداد البنية التحتية الأساسية
  - [x] 1.1 إنشاء مشروع Laravel 11 في مجلد `backend/` مع تهيئة `.env` وتثبيت الحزم: `laravel/sanctum`، `laravel-echo-server`، `predis/predis`، `intervention/image`، `pragmarx/google2fa-laravel`، `pest/pest`
    - تهيئة `config/sanctum.php` و`config/cors.php`
    - _المتطلبات: 22.1، 22.2_
  - [x] 1.2 إنشاء مشروع React + TypeScript + Tailwind في مجلد `frontend/` مع تثبيت: `axios`، `zustand`، `laravel-echo`، `pusher-js`، `react-router-dom`، `fast-check`، `vitest`
    - إنشاء `src/types/index.ts` بجميع الـ TypeScript interfaces (User, Role, Listing, Place, Message, Notification, ApiResponse, PaginatedResponse)
    - إنشاء `src/services/api.ts` مع Axios instance والـ interceptors (Bearer token + 401 handler)
    - _المتطلبات: 21.1، 21.5_
  - [x] 1.3 إنشاء `docker-compose.yml` يشغّل: Laravel (php-fpm + nginx)، React (node)، MySQL 8، Redis 7
    - _المتطلبات: 22.1_

- [x] 2. Migrations وقاعدة البيانات
  - [x] 2.1 كتابة migrations لجميع الجداول بالترتيب: `roles`، `users`، `otp_codes`، `listings`، `places`، `place_reviews`، `news`، `messages`، `notifications`، `service_requests`، `verifications`، `activity_logs`
    - تطبيق جميع الـ indexes المحددة في وثيقة التصميم (email, username, status, role_id, category, sender_id/receiver_id, is_read, created_at)
    - _المتطلبات: 22.3، 20.2_
  - [x] 2.2 كتابة Seeders: `RoleSeeder` بالأدوار السبعة، `AdminUserSeeder` بمستخدم مدير افتراضي
    - _المتطلبات: 22.3، 6.1_

- [x] 3. نماذج Laravel والـ Service Layer الأساسي
  - [x] 3.1 إنشاء جميع Models مع العلاقات والـ scopes: `User`، `Role`، `Listing`، `Place`، `PlaceReview`، `News`، `Message`، `Notification`، `ServiceRequest`، `Verification`، `OtpCode`، `ActivityLog`
    - `User` يستخدم `HasApiTokens`، `TwoFactorAuthenticatable`
    - `Listing` يحتوي على `scopeActive` و`scopeFeatured`
    - _المتطلبات: 1.8، 6.1_
  - [x] 3.2 إنشاء `app/Exceptions/Handler.php` بمعالجة موحدة لجميع أنواع الأخطاء (ValidationException, AuthenticationException, AuthorizationException, ModelNotFoundException, ThrottleRequestsException)
    - جميع الاستجابات بالعربية بالصيغة `{message, errors}`
    - _المتطلبات: 9.4_

- [x] 4. نظام الحماية والأمان
  - [x] 4.1 إنشاء `AdminMiddleware` و`VerifiedUserMiddleware` و`ActivityLogMiddleware`
    - `AdminMiddleware`: يتحقق من `user->isAdmin()` ويعيد 403 إذا لم يكن Admin
    - `VerifiedUserMiddleware`: يتحقق من `is_verified` ويعيد 403 للمستخدمين غير الموثقين
    - `ActivityLogMiddleware`: يسجل الأنشطة المحددة (login, logout, password_change, 2fa_toggle, listing_create, listing_delete)
    - _المتطلبات: 6.2، 9.8، 18.1_
  - [x] 4.2 تهيئة Rate Limiting في `RouteServiceProvider`: 60 req/min للـ API العامة، 10 req/min لـ endpoints المصادقة
    - تهيئة Security Headers middleware (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, HSTS)
    - تهيئة CORS للسماح فقط بنطاق الـ Frontend
    - _المتطلبات: 9.1، 9.2، 9.3، 9.7_

- [x] 5. نظام المصادقة - Backend
  - [x] 5.1 إنشاء `AuthService` و`AuthController` مع endpoints: `register`، `login`، `logout`، `me`
    - `register`: إنشاء مستخدم بحالة "قيد المراجعة"، تشفير كلمة المرور بـ bcrypt cost≥10، إرسال OTP Job
    - `login`: التحقق من البيانات، تسجيل IP وUser-Agent في `last_login_ip`/`last_login_device`، إعادة Sanctum token
    - `logout`: إبطال الـ token الحالي
    - _المتطلبات: 1.1، 1.3، 1.5، 1.8، 1.9_
  - [x]* 5.2 كتابة اختبار خاصية: التسجيل الصحيح ينتج token صالح
    - **الخاصية 1: التسجيل الصحيح ينتج token صالح**
    - **Validates: Requirements 1.1**
  - [x]* 5.3 كتابة اختبار خاصية: رفض البريد الإلكتروني المكرر
    - **الخاصية 2: رفض البريد الإلكتروني المكرر**
    - **Validates: Requirements 1.2**
  - [x]* 5.4 كتابة اختبار خاصية: كلمات المرور الضعيفة مرفوضة
    - **الخاصية 3: كلمات المرور الضعيفة مرفوضة**
    - **Validates: Requirements 1.7**
  - [x]* 5.5 كتابة اختبار خاصية: كلمات المرور مشفرة في قاعدة البيانات
    - **الخاصية 4: كلمات المرور مشفرة في قاعدة البيانات**
    - **Validates: Requirements 1.8**
  - [x]* 5.6 كتابة اختبار خاصية: تسجيل الخروج يبطل الـ Token
    - **الخاصية 5: تسجيل الخروج يبطل الـ Token**
    - **Validates: Requirements 1.5**
  - [x]* 5.7 كتابة اختبار خاصية: تسجيل بيانات الجهاز عند الدخول
    - **الخاصية 6: تسجيل بيانات الجهاز عند الدخول**
    - **Validates: Requirements 1.9**

- [x] 6. نظام OTP
  - [x] 6.1 إنشاء `OtpService` و`OtpController` مع Jobs: `SendOtpEmail`، `SendOtpSms`
    - `OtpService::generate()`: توليد رمز 6 أرقام، تشفيره، حفظه بصلاحية 10 دقائق
    - `OtpService::verify()`: التحقق من الرمز، تفعيل الحساب، تحديث `email_verified_at`
    - `resend-otp`: التحقق من مرور 60 ثانية قبل إعادة الإرسال
    - حظر بعد 3 محاولات خاطئة
    - _المتطلبات: 2.1، 2.2، 2.3، 2.4، 2.5، 2.6، 2.7_
  - [x]* 6.2 كتابة اختبار خاصية: التحقق من OTP يفعّل الحساب
    - **الخاصية 7: التحقق من OTP يفعّل الحساب**
    - **Validates: Requirements 2.3**
  - [x]* 6.3 كتابة اختبار وحدة: رفض OTP منتهي الصلاحية وحالات الحافة
    - _المتطلبات: 2.4، 2.6_

- [x] 7. إعادة تعيين وتغيير كلمة المرور
  - [x] 7.1 إضافة endpoints في `AuthController`: `forgot-password`، `reset-password`، `change-password`
    - `forgot-password`: إرسال رابط فريد صالح 60 دقيقة، رسالة نجاح عامة حتى لو البريد غير موجود، Rate Limit 1 طلب/5 دقائق
    - `reset-password`: التحقق من الرابط، تحديث كلمة المرور، إبطال جميع tokens النشطة
    - `change-password`: التحقق من كلمة المرور الحالية، رفض إذا كانت الجديدة مطابقة للقديمة
    - _المتطلبات: 3.1، 3.2، 3.3، 3.4، 3.5، 5.1، 5.2، 5.3_
  - [x]* 7.2 كتابة اختبار خاصية: إعادة تعيين كلمة المرور تبطل الـ Tokens
    - **الخاصية 8: إعادة تعيين كلمة المرور تبطل الـ Tokens**
    - **Validates: Requirements 3.3**
  - [x]* 7.3 كتابة اختبار خاصية: رابط إعادة التعيين يُستخدم مرة واحدة فقط
    - **الخاصية 9: رابط إعادة التعيين يُستخدم مرة واحدة فقط**
    - **Validates: Requirements 3.4**
  - [x]* 7.4 كتابة اختبار خاصية: تغيير كلمة المرور يُحدّث بيانات الدخول
    - **الخاصية 11: تغيير كلمة المرور يُحدّث بيانات الدخول**
    - **Validates: Requirements 5.1**

- [x] 8. التحقق بخطوتين (2FA)
  - [x] 8.1 إنشاء `TwoFactorService` و`TwoFactorController` مع endpoints: `2fa/setup`، `2fa/confirm`، `2fa/disable`
    - `setup`: توليد TOTP secret فريد، إعادة QR code
    - `confirm`: التحقق من رمز TOTP، تفعيل 2FA، إعادة 10 رموز احتياطية
    - `disable`: التحقق من كلمة المرور + TOTP، حذف المفتاح السري
    - تعديل `login` ليطلب TOTP إذا كان 2FA مفعلاً
    - _المتطلبات: 4.1، 4.2، 4.3، 4.4، 4.5، 4.6_
  - [x]* 8.2 كتابة اختبار خاصية: الرموز الاحتياطية لـ 2FA تُستخدم مرة واحدة
    - **الخاصية 10: الرموز الاحتياطية لـ 2FA تُستخدم مرة واحدة**
    - **Validates: Requirements 4.5**

- [x] 9. Checkpoint - التحقق من نظام المصادقة
  - تأكد من اجتياز جميع اختبارات المصادقة. اسأل المستخدم إذا كانت هناك أسئلة.

- [x] 10. رفع الملفات
  - [x] 10.1 إنشاء `StorageService` و`UploadController` مع endpoint `POST /api/upload`
    - قبول JPG/PNG/WebP بحجم ≤ 10MB، رفض الملفات التنفيذية (exe, php, js, sh)
    - توليد اسم فريد (UUID) لكل ملف، تنظيم في مجلدات (avatars/listings/documents)
    - ضغط الـ avatars إلى 400×400 بكسل باستخدام `intervention/image`
    - حذف الملف من التخزين عند حذف المحتوى المرتبط
    - _المتطلبات: 8.1، 8.2، 8.3، 8.4، 8.5_
  - [x]* 10.2 كتابة اختبار خاصية: رفع الملفات يعيد URL فريداً
    - **الخاصية 17: رفع الملفات يعيد URL فريداً**
    - **Validates: Requirements 8.1، 8.2**
  - [x]* 10.3 كتابة اختبار خاصية: رفض الملفات غير المدعومة أو الكبيرة
    - **الخاصية 15: رفض الملفات غير المدعومة أو الكبيرة**
    - **Validates: Requirements 7.2، 8.4**

- [x] 11. نظام الأدوار والصلاحيات - Backend
  - [x] 11.1 إنشاء `Admin/RoleController` مع CRUD كامل لـ `/api/admin/roles`
    - منع حذف دور "مدير النظام" في جميع الأحوال
    - التحقق من عدم وجود مستخدمين بالدور قبل الحذف، إعادة عدد المتأثرين
    - _المتطلبات: 6.3، 6.4، 6.5_
  - [x]* 11.2 كتابة اختبار خاصية: حماية endpoints الـ Admin من غير المدراء
    - **الخاصية 12: حماية endpoints الـ Admin من غير المدراء**
    - **Validates: Requirements 6.2**
  - [x]* 11.3 كتابة اختبار خاصية: منع حذف الأدوار المستخدمة
    - **الخاصية 13: منع حذف الأدوار المستخدمة**
    - **Validates: Requirements 6.4**

- [x] 12. نظام توثيق الهوية - Backend
  - [x] 12.1 إنشاء `VerificationController` (User) و`Admin/VerificationController` (Admin)
    - `POST /api/verifications`: رفع وثيقة (JPG/PNG/PDF ≤ 5MB)، حفظ في Storage، إنشاء طلب بحالة "معلق"
    - `PUT /api/admin/verifications/{id}`: قبول (تحديث `is_verified` + حالة الطلب في DB::transaction) أو رفض مع سبب + إشعار
    - منع تقديم أكثر من طلب نشط واحد
    - _المتطلبات: 7.1، 7.2، 7.3، 7.4، 7.5، 7.6_
  - [x]* 12.2 كتابة اختبار خاصية: طلبات التوثيق تُنشأ بحالة "معلق"
    - **الخاصية 14: طلبات التوثيق تُنشأ بحالة "معلق"**
    - **Validates: Requirements 7.1**
  - [x]* 12.3 كتابة اختبار خاصية: قبول التوثيق يُحدّث المستخدم ذرياً
    - **الخاصية 16: قبول التوثيق يُحدّث المستخدم ذرياً**
    - **Validates: Requirements 7.3**
  - [x]* 12.4 كتابة اختبار خاصية: حماية الموارد من الوصول غير المصرح
    - **الخاصية 18: حماية الموارد من الوصول غير المصرح**
    - **Validates: Requirements 9.8**

- [x] 13. سوق الإعلانات - Backend
  - [x] 13.1 إنشاء `ListingController` مع CRUD كامل لـ `/api/listings`
    - `store`: إنشاء إعلان بحالة "قيد المراجعة" للمستخدمين الموثقين فقط
    - `index`: إعادة الإعلانات النشطة فقط مع دعم فلترة (category, location, price range) وترتيب المميزة أولاً
    - `destroy`: التحقق من الملكية، حذف الصور من Storage
    - _المتطلبات: 10.1، 10.2، 10.3، 10.4، 10.7، 10.8، 10.9_
  - [x] 13.2 إنشاء `Admin/ListingController` مع endpoints: `approve`، `reject`، `feature`
    - إرسال إشعار لصاحب الإعلان عند القبول أو الرفض
    - _المتطلبات: 10.5، 10.6، 10.7_
  - [x]* 13.3 كتابة اختبار خاصية: الإعلانات الجديدة تُنشأ بحالة "قيد المراجعة"
    - **الخاصية 19: الإعلانات الجديدة تُنشأ بحالة "قيد المراجعة"**
    - **Validates: Requirements 10.1**
  - [x]* 13.4 كتابة اختبار خاصية: قائمة الإعلانات العامة تحتوي فقط على الإعلانات النشطة
    - **الخاصية 20: قائمة الإعلانات العامة تحتوي فقط على الإعلانات النشطة**
    - **Validates: Requirements 10.3**
  - [x]* 13.5 كتابة اختبار خاصية: منع حذف إعلانات الآخرين
    - **الخاصية 22: منع حذف إعلانات الآخرين**
    - **Validates: Requirements 10.9**

- [x] 14. دليل الأماكن - Backend
  - [x] 14.1 إنشاء `PlaceController` مع endpoints: `index`، `store`، `POST /places/{id}/reviews`
    - `index`: إعادة الأماكن النشطة مع `avg_rating` وعدد المراجعات، دعم فلترة بالتصنيف
    - `store`: إنشاء مكان بحالة "قيد المراجعة" للمستخدمين الموثقين
    - `reviews`: حفظ التقييم، تحديث `avg_rating` للمكان، منع التقييم المكرر
    - إخفاء العنوان والهاتف للـ Guests في الاستجابة
    - _المتطلبات: 11.1، 11.2، 11.3، 11.4، 11.5، 11.6، 11.7_
  - [x]* 14.2 كتابة اختبار خاصية: التقييم المتوسط يُحسب بشكل صحيح
    - **الخاصية 23: التقييم المتوسط يُحسب بشكل صحيح**
    - **Validates: Requirements 11.4**
  - [x]* 14.3 كتابة اختبار خاصية: منع التقييم المكرر
    - **الخاصية 24: منع التقييم المكرر**
    - **Validates: Requirements 11.5**

- [x] 15. نظام الأخبار - Backend
  - [x] 15.1 إنشاء `NewsController` (public) و`Admin/NewsController` مع CRUD كامل
    - `index` (public): إعادة المقالات المنشورة مرتبة من الأحدث
    - Admin CRUD: إنشاء/تعديل/حذف مع حذف الصورة من Storage عند الحذف
    - _المتطلبات: 12.1، 12.2، 12.3، 12.4، 12.5_

- [x] 16. نظام الإشعارات - Backend
  - [x] 16.1 إنشاء `NotificationService` و`NotificationController` مع endpoints: `index`، `PUT /{id}/read`، `PUT /read-all`
    - إنشاء `NotificationCreated` Broadcast Event
    - `NotificationService::create()`: إنشاء إشعار في DB وإطلاق الـ Event
    - `read-all`: تحديث جميع الإشعارات غير المقروءة في عملية واحدة
    - _المتطلبات: 14.1، 14.2، 14.3، 14.4، 14.5_
  - [x]* 16.2 كتابة اختبار خاصية: الأحداث تُنشئ إشعارات
    - **الخاصية 26: الأحداث تُنشئ إشعارات**
    - **Validates: Requirements 14.1**
  - [x]* 16.3 كتابة اختبار خاصية: تعليم الكل كمقروء يُصفّر الإشعارات غير المقروءة
    - **الخاصية 27: تعليم الكل كمقروء يُصفّر الإشعارات غير المقروءة**
    - **Validates: Requirements 14.4**

- [x] 17. الدردشة الفورية - Backend
  - [x] 17.1 إنشاء `MessageController` مع endpoints: `GET /messages/{userId}`، `POST /messages`
    - إنشاء `MessageSent` Broadcast Event على قناة `chat.{roomId}` الخاصة
    - `GET /messages/{userId}`: إعادة سجل الرسائل مرتبة زمنياً
    - `POST /messages`: حفظ الرسالة في DB وإطلاق الـ Event
    - تحديث `is_read` عند قراءة الرسائل مع إشعار للمرسل
    - _المتطلبات: 13.1، 13.2، 13.3، 13.4، 13.5، 13.6_
  - [x]* 17.2 كتابة اختبار خاصية: الرسائل تُحفظ في قاعدة البيانات
    - **الخاصية 25: الرسائل تُحفظ في قاعدة البيانات**
    - **Validates: Requirements 13.4**

- [x] 18. نظام طلبات الخدمات - Backend
  - [x] 18.1 إنشاء `ServiceRequestController` (User) و`Admin/ServiceRequestController`
    - `POST /api/service-requests`: إنشاء طلب بحالة "قيد الانتظار" للمستخدمين الموثقين
    - `GET /api/admin/service-requests`: قائمة الطلبات مع بيانات المستخدم
    - `PUT /api/admin/service-requests/{id}`: تحديث الحالة + إشعار للمستخدم
    - _المتطلبات: 15.1، 15.2، 15.3، 15.4_

- [x] 19. لوحة التحكم الإدارية - Backend
  - [x] 19.1 إنشاء `Admin/StatsController` مع endpoints: `GET /admin/stats`، `GET /admin/stats/growth`
    - `stats`: إجمالي المستخدمين، النشطون، طلبات التوثيق المعلقة، الإعلانات النشطة، نسبة النمو الشهري، توزيع الإعلانات بالتصنيف
    - `growth`: بيانات نمو المستخدمين والإعلانات على 6 أشهر
    - _المتطلبات: 16.1، 16.2، 16.3، 16.4، 16.5_
  - [x]* 19.2 كتابة اختبار خاصية: إحصائيات لوحة التحكم تعكس البيانات الفعلية
    - **الخاصية 28: إحصائيات لوحة التحكم تعكس البيانات الفعلية**
    - **Validates: Requirements 16.1**

- [x] 20. إدارة المستخدمين - Backend
  - [x] 20.1 إنشاء `Admin/UserController` مع CRUD كامل لـ `/api/admin/users`
    - `index`: فلترة بالدور والحالة والبحث، pagination بـ 20 مستخدم/صفحة
    - `update`: تعديل الاسم والدور والحالة والتوثيق
    - `ban`: تحديث الحالة إلى "محظور" + إبطال جميع tokens النشطة فوراً
    - `destroy`: حذف ذري للمستخدم وجميع بياناته، منع حذف آخر Admin
    - _المتطلبات: 17.1، 17.2، 17.3، 17.4، 17.5_
  - [x]* 20.2 كتابة اختبار خاصية: حظر المستخدم يبطل جميع tokens النشطة
    - **الخاصية 29: حظر المستخدم يبطل جميع tokens النشطة**
    - **Validates: Requirements 17.3**

- [x] 21. Checkpoint - التحقق من Backend الكامل
  - تأكد من اجتياز جميع اختبارات الـ Backend. اسأل المستخدم إذا كانت هناك أسئلة.

- [x] 22. Frontend - البنية الأساسية والمصادقة
  - [x] 22.1 إنشاء `src/store/authStore.ts` بـ Zustand مع: `token`، `user`، `login()`، `logout()`، `setUser()`
    - تخزين الـ token في localStorage مع تجديد تلقائي قبل انتهاء الصلاحية بـ 5 دقائق
    - _المتطلبات: 21.5_
  - [x] 22.2 إنشاء `src/services/auth.service.ts` بجميع دوال المصادقة: `register`، `login`، `logout`، `verifyOtp`، `resendOtp`، `forgotPassword`، `resetPassword`، `changePassword`
    - _المتطلبات: 21.1_
  - [x] 22.3 إنشاء صفحات المصادقة في `src/pages/auth/`: `LoginPage`، `RegisterPage`، `VerifyOtpPage`، `ForgotPasswordPage`، `ResetPasswordPage`
    - عرض مؤشر تحميل عند الانتظار، عرض أخطاء التحقق بجانب الحقول بالعربية
    - _المتطلبات: 21.1، 21.3، 21.4_
  - [x] 22.4 إنشاء `src/components/auth/TwoFactorSetup.tsx` لإعداد 2FA مع عرض QR code والرموز الاحتياطية
    - _المتطلبات: 4.1، 4.2_
  - [x] 22.5 إنشاء `src/hooks/useAuth.ts` مع Protected Route component يعيد توجيه غير المسجلين لصفحة الدخول مع حفظ الصفحة المطلوبة
    - _المتطلبات: 21.6_

- [x] 23. Frontend - سوق الإعلانات
  - [x] 23.1 إنشاء `src/pages/marketplace/MarketplacePage.tsx` مع قائمة الإعلانات، فلاتر (التصنيف، الموقع، نطاق السعر)، وعرض الإعلانات المميزة أولاً
    - _المتطلبات: 10.3، 10.4، 10.7_
  - [x] 23.2 إنشاء `src/pages/marketplace/CreateListingPage.tsx` مع نموذج إنشاء إعلان ورفع صورة
    - _المتطلبات: 10.1، 10.2_
  - [x]* 23.3 كتابة اختبار خاصية Frontend: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير
    - **الخاصية 21: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير**
    - **Validates: Requirements 10.4**

- [x] 24. Frontend - دليل الأماكن
  - [x] 24.1 إنشاء `src/pages/directory/DirectoryPage.tsx` مع قائمة الأماكن، فلترة بالتصنيف، وإخفاء العنوان/الهاتف للـ Guests
    - _المتطلبات: 11.1، 11.2، 11.6_
  - [x] 24.2 إنشاء `src/pages/directory/PlaceDetailPage.tsx` مع عرض التفاصيل والتقييمات ونموذج إضافة تقييم
    - _المتطلبات: 11.4، 11.5_

- [x] 25. Frontend - الأخبار والإشعارات
  - [x] 25.1 إنشاء `src/pages/news/NewsPage.tsx` مع قائمة الأخبار مرتبة من الأحدث
    - _المتطلبات: 12.2_
  - [x] 25.2 إنشاء `src/components/shared/NotificationBell.tsx` مع قائمة الإشعارات، تمييز المقروء/غير المقروء، وزر "تعليم الكل كمقروء"
    - _المتطلبات: 14.2، 14.3، 14.4_

- [x] 26. Frontend - الدردشة الفورية
  - [x] 26.1 إنشاء `src/services/echo.service.ts` مع إعداد Laravel Echo + Pusher والاشتراك في القنوات الخاصة
    - إنشاء `src/hooks/useEcho.ts` للاشتراك في قناة الدردشة وقناة الإشعارات
    - _المتطلبات: 13.1، 14.5_
  - [x] 26.2 إنشاء `src/pages/chat/ChatPage.tsx` مع قائمة المحادثات وواجهة الدردشة الفورية
    - عرض الرسائل السابقة، إرسال رسائل جديدة، تحديث فوري عبر Echo
    - _المتطلبات: 13.1، 13.2، 13.3، 13.4_

- [x] 27. Frontend - لوحة التحكم الإدارية
  - [x] 27.1 إنشاء `src/pages/admin/AdminDashboard.tsx` مع إحصائيات حقيقية من API (المستخدمون، التوثيق، الإعلانات، نمو شهري)
    - _المتطلبات: 16.1، 16.2، 16.3، 16.4_
  - [x] 27.2 إنشاء `src/pages/admin/UsersManagement.tsx` مع جدول المستخدمين، فلاتر، pagination، وأزرار الحظر/الحذف/التعديل
    - _المتطلبات: 17.1، 17.2، 17.3، 17.4_
  - [x] 27.3 إنشاء `src/pages/admin/AdApprovalPage.tsx` مع قائمة الإعلانات قيد المراجعة وأزرار القبول/الرفض/التمييز
    - _المتطلبات: 10.5، 10.6، 10.7_
  - [x] 27.4 إنشاء `src/pages/admin/VerificationRequestsPage.tsx` مع قائمة طلبات التوثيق وأزرار القبول/الرفض مع سبب
    - _المتطلبات: 7.3، 7.4، 7.6_
  - [x] 27.5 إنشاء `src/pages/admin/RolesManagement.tsx` مع CRUD الأدوار
    - _المتطلبات: 6.3، 6.4، 6.5_
  - [x] 27.6 إنشاء `src/pages/admin/NewsManagement.tsx` مع CRUD الأخبار ورفع الصور
    - _المتطلبات: 12.1، 12.3، 12.4_

- [x] 28. تسجيل نشاط المستخدمين والـ Caching
  - [x] 28.1 تفعيل `ActivityLogMiddleware` على الـ routes المحددة وإنشاء `ActivityLogService::log()`
    - إضافة Job لحذف السجلات الأقدم من 90 يوماً تلقائياً
    - _المتطلبات: 18.1، 18.2، 18.3_
  - [x] 28.2 إضافة Redis Cache في `RoleController` و`StatsController` لمدة 60 دقيقة
    - إبطال الـ Cache عند تعديل الأدوار أو البيانات المخزنة
    - _المتطلبات: 20.3_

- [x] 29. اختبارات الخصائص الأمامية (Frontend Property Tests)
  - [x]* 29.1 كتابة اختبار خاصية Frontend بـ fast-check: فلترة الإعلانات (الخاصية 21)
    - **الخاصية 21: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير**
    - **Validates: Requirements 10.4**
  - [x]* 29.2 كتابة اختبار خاصية Frontend: التحقق من صحة بيانات النماذج (كلمة المرور، البريد الإلكتروني)
    - **الخاصية 3: كلمات المرور الضعيفة مرفوضة (Frontend validation)**
    - **Validates: Requirements 1.7**

- [x] 30. Checkpoint نهائي وإعداد النشر
  - [x] 30.1 إنشاء `README.md` يشرح خطوات التثبيت والتشغيل في 10 خطوات أو أقل
    - توثيق جميع متغيرات `.env.example` للـ Backend والـ Frontend
    - _المتطلبات: 22.4، 22.2_
  - [x] 30.2 التأكد من اجتياز جميع الاختبارات: `php artisan test --parallel` و`vitest --run`
    - اسأل المستخدم إذا كانت هناك أسئلة قبل الإغلاق.

## ملاحظات

- المهام المعلّمة بـ `*` اختيارية ويمكن تخطيها للوصول السريع لـ MVP
- كل مهمة تشير إلى متطلبات محددة لضمان التتبع الكامل
- نقاط التحقق (Checkpoints) تضمن التحقق التدريجي من الجودة
- اختبارات الخصائص تُنفَّذ بحد أدنى 100 تكرار مع مدخلات عشوائية
- اختبارات الوحدة تُكمل اختبارات الخصائص بالتحقق من حالات الحافة المحددة
