# وثيقة التصميم — Admin Dashboard Comprehensive

## نظرة عامة (Overview)

هذه الميزة توسّع لوحة إدارة منصة "جسر" لتشمل صلاحيات كاملة على دورة حياة المستخدمين والإعلانات والأماكن، إضافةً إلى نظام محادثات مرتبط بالإعلانات مع أرشيف مراقبة للأدمن.

المشروع قائم على:
- **Backend**: Laravel 11 + Sanctum + Laravel Echo (Pusher)
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **قاعدة البيانات**: SQLite (تطوير) / MySQL (إنتاج)

### الأهداف الرئيسية

1. توسيع `UsersManagement.tsx` لتشمل: إضافة مستخدم، تعليق، تعديل الدور، إعادة كلمة المرور، طلب التوثيق
2. توسيع `AdApprovalPage.tsx` لتشمل: عرض جميع الحالات، تصفية متقدمة، حذف الإعلان، تغيير الحالة يدوياً
3. إبقاء `PlacesManagement.tsx` كما هو مع التحقق من اكتمال الوظائف
4. إضافة `Chat_Modal` منبثق في صفحة الإعلان مع WebSocket
5. إضافة صفحة `AdminChatLogPage` لعرض سجلات المحادثات
6. إضافة migration لعمود `listing_id` في جدول `messages`

---

## المعمارية (Architecture)

```mermaid
graph TD
    subgraph Frontend
        A[AdminDashboard] --> B[UsersManagement]
        A --> C[AdApprovalPage]
        A --> D[PlacesManagement]
        A --> E[VerificationRequestsPage]
        A --> F[AdminChatLogPage - جديد]
        G[ListingDetailPage] --> H[ChatModal - جديد]
    end

    subgraph Backend API
        B --> U[Admin/UserController]
        C --> L[Admin/ListingController]
        D --> P[Admin/PlaceController]
        E --> V[Admin/VerificationController]
        F --> MC[Admin/ChatLogController - جديد]
        H --> MSG[MessageController - موسّع]
    end

    subgraph Services
        U --> NS[NotificationService]
        U --> ALS[ActivityLogService]
        L --> NS
        V --> NS
        MSG --> WS[WebSocket / Pusher]
    end

    subgraph Database
        MSG --> DB_MSG[(messages + listing_id)]
        L --> DB_LIST[(listings)]
        U --> DB_USR[(users)]
    end
```

### تدفق Chat Modal

```mermaid
sequenceDiagram
    participant User
    participant ListingDetailPage
    participant ChatModal
    participant MessageController
    participant WebSocket

    User->>ListingDetailPage: يضغط "تواصل مع المُعلن"
    ListingDetailPage->>ChatModal: يفتح Modal مع listing_id + receiver_id
    ChatModal->>MessageController: GET /messages/{userId}?listing_id={id}
    MessageController-->>ChatModal: تاريخ المحادثة
    User->>ChatModal: يكتب رسالة ويرسل
    ChatModal->>MessageController: POST /messages {receiver_id, content, listing_id}
    MessageController->>WebSocket: broadcast(MessageSent)
    WebSocket-->>ChatModal: رسالة جديدة في الوقت الفعلي
```

---

## المكونات والواجهات (Components and Interfaces)

### Backend — Controllers الجديدة والمعدّلة

#### 1. `Admin\UserController` — توسيع

| Method | Route | الوصف |
|--------|-------|-------|
| `store` | `POST /admin/users` | إنشاء مستخدم جديد |
| `suspend` | `POST /admin/users/{user}/suspend` | تعليق مؤقت (قيد المراجعة) |

الدوال الموجودة مسبقاً: `index`, `show`, `update`, `ban`, `resetPassword`, `notifyVerification`, `destroy`

#### 2. `Admin\ListingController` — توسيع

| Method | Route | الوصف |
|--------|-------|-------|
| `destroy` | `DELETE /admin/listings/{listing}` | حذف إعلان |
| `updateStatus` | `PUT /admin/listings/{listing}/status` | تغيير الحالة يدوياً |

الدوال الموجودة: `index`, `approve`, `reject`, `feature`

#### 3. `Admin\ChatLogController` — جديد

| Method | Route | الوصف |
|--------|-------|-------|
| `index` | `GET /admin/chat-logs` | قائمة المحادثات مجمّعة حسب الإعلان |
| `show` | `GET /admin/chat-logs/{listingId}/{userId1}/{userId2}` | تفاصيل محادثة |

#### 4. `MessageController` — توسيع

- `store`: إضافة `listing_id` (nullable) إلى validation وحفظه
- `index`: إضافة فلتر `listing_id` اختياري

### Frontend — المكونات الجديدة والمعدّلة

#### 1. `ChatModal.tsx` — جديد

```typescript
interface ChatModalProps {
  listingId: number;
  receiverId: number;
  receiverName: string;
  onClose: () => void;
}
```

- يستخدم `useChatChannel` hook الموجود للـ WebSocket
- يرسل `listing_id` مع كل رسالة
- يُخفى إذا كان `receiverId === currentUser.id`

#### 2. `AdminChatLogPage.tsx` — جديد

- عرض المحادثات مجمّعة حسب الإعلان
- بحث بمعرّف الإعلان أو اسم المستخدم
- قراءة فقط

#### 3. `UsersManagement.tsx` — توسيع

إضافة:
- زر "إضافة مستخدم" + Modal نموذج الإضافة
- زر "تعليق مؤقت" (suspend)
- زر "إعادة كلمة المرور" + Modal
- زر "طلب التوثيق"
- فلتر الدور

#### 4. `AdApprovalPage.tsx` — توسيع

إضافة:
- عرض جميع الحالات (ليس فقط "قيد المراجعة")
- فلتر التصنيف
- زر "حذف الإعلان"
- تغيير الحالة يدوياً عبر dropdown

#### 5. `ListingDetailPage.tsx` — توسيع

إضافة:
- زر "تواصل مع المُعلن" (مخفي إذا كان المستخدم هو المُعلن)
- تضمين `<ChatModal />`

---

## نماذج البيانات (Data Models)

### Migration جديد: `add_listing_id_to_messages_table`

```php
Schema::table('messages', function (Blueprint $table) {
    $table->foreignId('listing_id')
          ->nullable()
          ->after('receiver_id')
          ->constrained('listings')
          ->nullOnDelete();
    $table->index('listing_id');
});
```

### Message Model — تحديث

```php
protected $fillable = [
    'sender_id', 'receiver_id', 'listing_id', 'content', 'is_read'
];
```

إضافة علاقة:
```php
public function listing(): BelongsTo
{
    return $this->belongsTo(Listing::class);
}
```

### Listing Model — لا تغيير في الـ schema

العلاقة العكسية (اختياري):
```php
public function messages(): HasMany
{
    return $this->hasMany(Message::class);
}
```

### User Model — لا تغيير

### بنية استجابة Chat Log API

```json
{
  "data": [
    {
      "listing_id": 42,
      "listing_title": "شقة للإيجار",
      "participants": [
        { "id": 5, "name": "أحمد" },
        { "id": 12, "name": "محمد" }
      ],
      "last_message_at": "2025-01-15T10:30:00Z",
      "messages_count": 8
    }
  ]
}
```

### بنية طلب إنشاء مستخدم جديد

```json
{
  "name": "string|required",
  "email": "string|email|unique",
  "password": "string|min:8|confirmed",
  "role_id": "integer|exists:roles,id"
}
```

### بنية طلب إرسال رسالة (محدّث)

```json
{
  "receiver_id": "integer|required",
  "content": "string|required|max:2000",
  "listing_id": "integer|nullable|exists:listings,id"
}
```

---

## خصائص الصحة (Correctness Properties)

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: تصفية المستخدمين تُرجع نتائج متسقة

*For any* نص بحث أو فلتر حالة أو فلتر دور، يجب أن تحتوي جميع النتائج المُرجَعة فقط على مستخدمين يستوفون جميع معايير الفلتر المُطبَّقة، ولا تتجاوز كل صفحة 20 مستخدماً.

**Validates: Requirements 1.1, 1.2, 1.3**

---

### Property 2: عمليات تقييد المستخدم تُبطل جلساته وتُغيّر حالته

*For any* مستخدم نشط غير مدير، عند تطبيق عملية التعليق المؤقت أو الحظر الدائم، يجب أن تُحذف جميع tokens الخاصة به وأن تتغير حالته إلى القيمة المطلوبة، وأن تُرجع أي طلبات لاحقة بتوكنه القديم استجابة 401.

**Validates: Requirements 3.2, 3.3**

---

### Property 3: حماية مدير النظام من الحظر والحذف

*For any* مستخدم بدور `مدير النظام`، يجب أن ترفض عمليات الحظر والحذف بـ HTTP 403، وأن تبقى بيانات المستخدم دون تغيير في قاعدة البيانات.

**Validates: Requirements 3.4, 5.3**

---

### Property 4: إعادة تعيين كلمة المرور تُبطل الجلسات وتُحدّث كلمة المرور

*For any* مستخدم وكلمة مرور جديدة صالحة (8+ أحرف، أحرف كبيرة وصغيرة وأرقام)، عند إعادة التعيين يجب أن تُحذف جميع tokens النشطة وأن تكون كلمة المرور الجديدة صالحة للمصادقة. أي كلمة مرور لا تستوفي الشروط يجب أن تُرجع 422.

**Validates: Requirements 4.1, 4.3**

---

### Property 5: قبول أو رفض التوثيق يُحدّث الحالة ويُرسل إشعاراً

*For any* طلب توثيق معلق، عند قبوله يجب أن يُصبح `is_verified = true` للمستخدم وتتغير حالة الطلب إلى `مقبول` ويُنشأ إشعار قبول؛ وعند رفضه مع سبب يجب أن تتغير الحالة إلى `مرفوض` ويُنشأ إشعار رفض يتضمن السبب.

**Validates: Requirements 6.3, 6.4**

---

### Property 6: تغيير حالة الإعلان يُحدّث قاعدة البيانات ويُرسل إشعاراً للمُعلن

*For any* إعلان وأي حالة صالحة (نشط، مرفوض، قيد المراجعة)، عند تغيير الحالة يجب أن تُحدَّث الحالة في قاعدة البيانات فوراً؛ وعند القبول أو الرفض يجب أن يُنشأ إشعار للمُعلن يتضمن سبب الرفض إن وُجد.

**Validates: Requirements 8.1, 8.2, 8.5**

---

### Property 7: تمييز الإعلان خاصية idempotent بالتطبيق المزدوج

*For any* إعلان، تطبيق عملية التمييز مرتين متتاليتين يجب أن يُعيد الإعلان إلى حالة `is_featured` الأصلية (toggle round-trip).

**Validates: Requirements 8.3**

---

### Property 8: الرسائل المرتبطة بإعلان تحفظ listing_id وتُرجَع في الاستعلامات

*For any* رسالة مُرسَلة مع `listing_id` صالح، يجب أن يُحفظ `listing_id` في سجل الرسالة في قاعدة البيانات ويُرجَع عند الاستعلام؛ وللرسائل المُرسَلة بدون `listing_id` يجب أن تبقى القيمة `null`.

**Validates: Requirements 10.2, 11.1, 12.2, 12.3**

---

### Property 9: سجلات المحادثات مرتبة زمنياً ومتسقة مع معيار البحث

*For any* محادثة مختارة، يجب أن تكون رسائلها مرتبة تصاعدياً حسب `created_at`؛ ولأي معيار بحث (معرّف إعلان أو اسم مستخدم)، يجب أن تحتوي جميع المحادثات المُرجَعة فقط على محادثات تستوفي معيار البحث.

**Validates: Requirements 11.3, 11.4**

---

### Property 10: حماية مسارات الإدارة من غير المصرّح لهم

*For any* طلب HTTP إلى أي مسار تحت `/api/admin/*`، يجب أن تُرجع الاستجابة 403 للمستخدم غير المدير، و401 للمستخدم غير المسجّل، بغض النظر عن المسار المحدد أو طريقة الطلب.

**Validates: Requirements 13.1, 13.2**

---

### Property 11: تسجيل العمليات الحساسة في activity_logs

*For any* عملية إدارية حساسة (حظر، تعليق، حذف مستخدم، تغيير دور، إعادة تعيين كلمة مرور)، يجب أن يُضاف سجل جديد في جدول `activity_logs` يحتوي على معرّف المدير المنفّذ ونوع العملية وتوقيتها.

**Validates: Requirements 13.3**

---

## معالجة الأخطاء (Error Handling)

### Backend

| الحالة | الاستجابة |
|--------|-----------|
| مستخدم غير مسجّل يصل لمسار admin | 401 Unauthorized |
| مستخدم عادي يصل لمسار admin | 403 Forbidden |
| محاولة حظر/حذف مدير النظام | 403 مع رسالة عربية |
| محاولة حذف آخر مدير | 403 مع رسالة تحذيرية |
| محاولة حذف الحساب الذاتي | 403 مع رسالة خطأ |
| بريد إلكتروني مكرر عند إنشاء مستخدم | 422 Unprocessable Entity |
| كلمة مرور لا تستوفي الشروط | 422 مع تفاصيل الحقول |
| listing_id غير موجود في قاعدة البيانات | 422 validation error |

### Frontend

- جميع طلبات API مغلّفة بـ try/catch مع عرض رسالة خطأ للمستخدم
- عمليات الحذف والحظر تستلزم تأكيداً (confirm dialog أو Modal)
- حالات التحميل تُعرض بـ spinner أو skeleton
- أخطاء الشبكة تُعرض بـ toast notification

---

## استراتيجية الاختبار (Testing Strategy)

### نهج الاختبار المزدوج

يُستخدم كلا النوعين بشكل تكاملي:
- **Unit/Feature Tests**: أمثلة محددة، حالات حافة، شروط الخطأ
- **Property-Based Tests**: خصائص عامة تُختبر عبر مدخلات عشوائية متعددة

### اختبارات الوحدة والتكامل (PHPUnit)

```php
// أمثلة على اختبارات محددة
test('admin can create user with valid data');
test('duplicate email returns 422');
test('non-admin cannot access admin routes');
test('last admin cannot be deleted');
test('messages migration adds listing_id as nullable');
```

### اختبارات الخصائص (Property-Based Tests)

مكتبة مقترحة للـ Backend: **eris/eris** (PHP property-based testing)
مكتبة مقترحة للـ Frontend: **fast-check** (موجودة بالفعل في المشروع)

الحد الأدنى: **100 تكرار** لكل اختبار خاصية.

كل اختبار خاصية يُوسَم بتعليق:
```
// Feature: admin-dashboard-comprehensive, Property {N}: {property_text}
```

#### تغطية الخصائص

| الخاصية | الملف | النوع |
|---------|-------|-------|
| Property 1: تصفية المستخدمين | `AdminUserFilterPropertyTest.php` | property |
| Property 2: تقييد المستخدم يُبطل الجلسات | `AdminBanPropertyTest.php` | property |
| Property 3: حماية مدير النظام | `AdminProtectionPropertyTest.php` | property |
| Property 4: إعادة كلمة المرور | `AdminPasswordResetPropertyTest.php` | property |
| Property 5: قبول/رفض التوثيق | `AdminVerificationPropertyTest.php` | property |
| Property 6: تغيير حالة الإعلان | `AdminListingStatusPropertyTest.php` | property |
| Property 7: تمييز الإعلان idempotent | `AdminListingFeaturePropertyTest.php` | property |
| Property 8: حفظ listing_id في الرسائل | `MessageListingPropertyTest.php` | property |
| Property 9: سجلات المحادثات مرتبة ومتسقة | `AdminChatLogPropertyTest.php` | property |
| Property 10: حماية مسارات الإدارة | `AdminRouteProtectionPropertyTest.php` | property |
| Property 11: تسجيل العمليات الحساسة | `ActivityLogPropertyTest.php` | property |

### اختبارات الواجهة الأمامية (fast-check)

```typescript
// Feature: admin-dashboard-comprehensive, Property 1: user filter consistency
fc.assert(fc.property(
  fc.record({ search: fc.string(), status: fc.constantFrom('نشط', 'محظور', '') }),
  async ({ search, status }) => {
    const results = await filterUsers(search, status);
    return results.every(u => matchesFilter(u, search, status));
  }
), { numRuns: 100 });
```
