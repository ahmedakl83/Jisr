# خطة التنفيذ: Admin Dashboard Comprehensive

## نظرة عامة

توسعة شاملة للوحة إدارة منصة "جسر" تشمل: migration لربط الرسائل بالإعلانات، توسيع controllers الإدارة، إنشاء نظام سجلات المحادثات، وتطوير الواجهة الأمامية بمكونات جديدة ومحسّنة.

## المهام

- [x] 1. Migration: إضافة listing_id إلى جدول messages
  - إنشاء migration جديد `add_listing_id_to_messages_table`
  - إضافة عمود `listing_id` nullable foreign key يشير إلى `listings`
  - إضافة `nullOnDelete()` لحماية الرسائل عند حذف الإعلان
  - إضافة index على `listing_id` لتحسين الأداء
  - _Requirements: 12.1, 12.3, 12.4_

- [x] 2. تحديث Message Model وإضافة علاقة Listing
  - إضافة `listing_id` إلى `$fillable`
  - إضافة علاقة `listing(): BelongsTo`
  - _Requirements: 12.2_

- [x] 3. توسيع MessageController لدعم listing_id
  - إضافة `listing_id` (nullable) إلى validation في `store()`
  - حفظ `listing_id` في سجل الرسالة
  - إضافة فلتر `listing_id` اختياري في `index()`
  - _Requirements: 10.2, 12.2_

  - [ ]* 3.1 كتابة property test: حفظ listing_id في الرسائل
    - **Property 8: الرسائل المرتبطة بإعلان تحفظ listing_id وتُرجَع في الاستعلامات**
    - **Validates: Requirements 10.2, 11.1, 12.2, 12.3**
    - الملف: `backend/tests/Feature/MessageListingPropertyTest.php`

- [x] 4. توسيع Admin\UserController: إضافة store وsuspend
  - [x] 4.1 إضافة دالة `store()`: إنشاء مستخدم جديد مع validation كامل (name, email, password, role_id)
    - التحقق من عدم تكرار البريد الإلكتروني (422 عند التكرار)
    - تسجيل العملية في `activity_logs`
    - _Requirements: 2.1, 2.3, 2.4, 13.3_
  - [x] 4.2 إضافة دالة `suspend()`: تعليق مؤقت للمستخدم
    - تغيير الحالة إلى `قيد المراجعة`
    - حذف جميع tokens النشطة
    - رفض تعليق مدير النظام بـ 403
    - تسجيل العملية في `activity_logs`
    - _Requirements: 3.2, 3.4, 13.3_

  - [ ]* 4.3 كتابة property test: تصفية المستخدمين
    - **Property 1: تصفية المستخدمين تُرجع نتائج متسقة**
    - **Validates: Requirements 1.1, 1.2, 1.3**
    - الملف: `backend/tests/Feature/AdminUserFilterPropertyTest.php`

  - [ ]* 4.4 كتابة property test: تقييد المستخدم يُبطل الجلسات
    - **Property 2: عمليات تقييد المستخدم تُبطل جلساته وتُغيّر حالته**
    - **Validates: Requirements 3.2, 3.3**
    - الملف: `backend/tests/Feature/AdminBanPropertyTest.php`

  - [ ]* 4.5 كتابة property test: حماية مدير النظام
    - **Property 3: حماية مدير النظام من الحظر والحذف**
    - **Validates: Requirements 3.4, 5.3**
    - الملف: `backend/tests/Feature/AdminProtectionPropertyTest.php`

  - [ ]* 4.6 كتابة property test: إعادة كلمة المرور
    - **Property 4: إعادة تعيين كلمة المرور تُبطل الجلسات وتُحدّث كلمة المرور**
    - **Validates: Requirements 4.1, 4.3**
    - الملف: `backend/tests/Feature/AdminPasswordResetPropertyTest.php`

- [x] 5. توسيع Admin\ListingController: إضافة destroy وupdateStatus
  - [x] 5.1 إضافة دالة `destroy()`: حذف إعلان نهائياً
    - _Requirements: 8.4_
  - [x] 5.2 إضافة دالة `updateStatus()`: تغيير حالة الإعلان يدوياً
    - قبول الحالات: `نشط`, `مرفوض`, `قيد المراجعة`
    - إرسال إشعار للمُعلن عند القبول أو الرفض
    - _Requirements: 8.5, 8.1, 8.2_

  - [ ]* 5.3 كتابة property test: تغيير حالة الإعلان
    - **Property 6: تغيير حالة الإعلان يُحدّث قاعدة البيانات ويُرسل إشعاراً للمُعلن**
    - **Validates: Requirements 8.1, 8.2, 8.5**
    - الملف: `backend/tests/Feature/AdminListingStatusPropertyTest.php`

  - [ ]* 5.4 كتابة property test: تمييز الإعلان idempotent
    - **Property 7: تمييز الإعلان خاصية idempotent بالتطبيق المزدوج**
    - **Validates: Requirements 8.3**
    - الملف: `backend/tests/Feature/AdminListingFeaturePropertyTest.php`

- [x] 6. إنشاء Admin\ChatLogController
  - [x] 6.1 إنشاء الملف `backend/app/Http/Controllers/Api/Admin/ChatLogController.php`
    - دالة `index()`: قائمة المحادثات مجمّعة حسب `listing_id` مع بيانات المشاركين وعدد الرسائل وآخر رسالة
    - دعم البحث بمعرّف الإعلان أو اسم المستخدم
    - _Requirements: 11.2, 11.4_
  - [x] 6.2 إضافة دالة `show()`: تفاصيل محادثة بين مستخدمَين لإعلان محدد
    - الرسائل مرتبة تصاعدياً حسب `created_at`
    - قراءة فقط
    - _Requirements: 11.3, 11.5_

  - [ ]* 6.3 كتابة property test: سجلات المحادثات مرتبة ومتسقة
    - **Property 9: سجلات المحادثات مرتبة زمنياً ومتسقة مع معيار البحث**
    - **Validates: Requirements 11.3, 11.4**
    - الملف: `backend/tests/Feature/AdminChatLogPropertyTest.php`

- [x] 7. تحديث routes/api.php بالمسارات الجديدة
  - إضافة `POST /admin/users` → `UserController@store`
  - إضافة `POST /admin/users/{user}/suspend` → `UserController@suspend`
  - إضافة `DELETE /admin/listings/{listing}` → `ListingController@destroy`
  - إضافة `PUT /admin/listings/{listing}/status` → `ListingController@updateStatus`
  - إضافة `GET /admin/chat-logs` → `ChatLogController@index`
  - إضافة `GET /admin/chat-logs/{listingId}/{userId1}/{userId2}` → `ChatLogController@show`
  - _Requirements: 13.1, 13.2_

  - [ ]* 7.1 كتابة property test: حماية مسارات الإدارة
    - **Property 10: حماية مسارات الإدارة من غير المصرّح لهم**
    - **Validates: Requirements 13.1, 13.2**
    - الملف: `backend/tests/Feature/AdminRouteProtectionPropertyTest.php`

  - [ ]* 7.2 كتابة property test: تسجيل العمليات الحساسة
    - **Property 11: تسجيل العمليات الحساسة في activity_logs**
    - **Validates: Requirements 13.3**
    - الملف: `backend/tests/Feature/ActivityLogPropertyTest.php`

- [x] 8. Checkpoint — Backend
  - تأكد من نجاح جميع الاختبارات، واسأل المستخدم إذا كان لديه أي استفسارات.

- [x] 9. توسيع UsersManagement.tsx
  - [x] 9.1 إضافة زر "إضافة مستخدم" وModal نموذج الإضافة
    - حقول: الاسم، البريد، كلمة المرور، الدور
    - استدعاء `POST /admin/users`
    - _Requirements: 2.1, 2.3, 2.4_
  - [x] 9.2 إضافة زر "تعليق مؤقت" في جدول المستخدمين
    - استدعاء `POST /admin/users/{id}/suspend`
    - _Requirements: 3.2_
  - [x] 9.3 إضافة زر "إعادة كلمة المرور" وModal التأكيد
    - استدعاء `POST /admin/users/{id}/reset-password`
    - _Requirements: 4.1, 4.3_
  - [x] 9.4 إضافة زر "طلب التوثيق" للمستخدمين غير الموثقين
    - استدعاء `POST /admin/users/{id}/notify-verification`
    - _Requirements: 5.1_
  - [x] 9.5 إضافة فلتر الدور في شريط التصفية
    - استدعاء `GET /admin/roles` لتحميل الأدوار المتاحة
    - _Requirements: 1.3_

  - [ ]* 9.6 كتابة property test (frontend): تصفية المستخدمين
    - **Property 1: تصفية المستخدمين تُرجع نتائج متسقة**
    - **Validates: Requirements 1.1, 1.2, 1.3**
    - الملف: `frontend/src/tests/admin-user-filter.property.test.ts`

- [x] 10. توسيع AdApprovalPage.tsx
  - [x] 10.1 تغيير الفلتر الافتراضي لعرض جميع الحالات (ليس فقط "قيد المراجعة")
    - إضافة فلتر الحالة (نشط، قيد المراجعة، مرفوض، الكل)
    - إضافة فلتر التصنيف
    - إضافة pagination
    - _Requirements: 7.1, 7.2_
  - [x] 10.2 إضافة زر "حذف الإعلان" مع تأكيد
    - استدعاء `DELETE /admin/listings/{id}`
    - _Requirements: 8.4_
  - [x] 10.3 إضافة dropdown لتغيير الحالة يدوياً
    - استدعاء `PUT /admin/listings/{id}/status`
    - _Requirements: 8.5_

- [x] 11. إنشاء ChatModal.tsx
  - إنشاء `frontend/src/components/shared/ChatModal.tsx`
  - Props: `listingId`, `receiverId`, `receiverName`, `onClose`
  - تحميل تاريخ المحادثة عبر `GET /messages/{receiverId}?listing_id={listingId}`
  - إرسال الرسائل مع `listing_id` عبر `POST /messages`
  - استخدام `useChatChannel` hook للـ WebSocket
  - عرض الرسائل مرتبة زمنياً
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

  - [ ]* 11.1 كتابة property test (frontend): ChatModal
    - **Property 8: الرسائل المرتبطة بإعلان تحفظ listing_id وتُرجَع في الاستعلامات**
    - **Validates: Requirements 10.2, 12.2, 12.3**
    - الملف: `frontend/src/tests/chat-modal.property.test.ts`

- [x] 12. إنشاء AdminChatLogPage.tsx
  - إنشاء `frontend/src/pages/admin/AdminChatLogPage.tsx`
  - عرض قائمة المحادثات مجمّعة حسب الإعلان عبر `GET /admin/chat-logs`
  - بحث بمعرّف الإعلان أو اسم المستخدم
  - عند اختيار محادثة: عرض الرسائل الكاملة عبر `GET /admin/chat-logs/{listingId}/{userId1}/{userId2}`
  - قراءة فقط (بدون إمكانية الإرسال)
  - _Requirements: 11.2, 11.3, 11.4, 11.5_

- [x] 13. توسيع ListingDetailPage: إضافة زر التواصل عبر ChatModal
  - استبدال رابط `/chat?user=...` بفتح `<ChatModal />`
  - تمرير `listingId` و`receiverId` و`receiverName` للـ Modal
  - إخفاء الزر إذا كان `listing.user_id === user?.id`
  - _Requirements: 10.1, 10.5_

- [x] 14. تحديث App.tsx بالمسارات الجديدة
  - إضافة import لـ `AdminChatLogPage`
  - إضافة Route: `/admin/chat-logs` → `AdminChatLogPage` (requireAdmin)
  - إضافة رابط "سجلات المحادثات" في `AdminDashboard.tsx` ضمن قائمة الإدارة السريعة
  - _Requirements: 11.2_

- [x] 15. Checkpoint النهائي — تأكد من اكتمال التكامل
  - تأكد من نجاح جميع الاختبارات، واسأل المستخدم إذا كان لديه أي استفسارات.

## ملاحظات

- المهام المُعلَّمة بـ `*` اختيارية ويمكن تخطيها للحصول على MVP أسرع
- كل مهمة تشير إلى متطلبات محددة لضمان التتبع الكامل
- اختبارات الخصائص تستخدم `eris/eris` للـ Backend و`fast-check` للـ Frontend
- الحد الأدنى لكل اختبار خاصية: 100 تكرار
- كل اختبار خاصية يُوسَم بـ: `// Feature: admin-dashboard-comprehensive, Property {N}: {property_text}`
