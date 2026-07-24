# سكريبتات تشغيل المشروع

## البورتات الافتراضية

تم تثبيت البورتات التالية كوضع افتراضي للمشروع:

- **Frontend (Vite)**: `5173`
- **Backend (Laravel)**: `8001`

⚠️ **مهم**: لا تقم بتغيير هذه البورتات إلا في حالة الضرورة القصوى.

## الملفات

### 1. `check-ports.ps1`
سكريبت للتحقق من توفر البورتات المطلوبة قبل التشغيل.

**الاستخدام:**
```powershell
.\scripts\check-ports.ps1
```

**الخرج:**
- ✅ إذا كانت جميع البورتات متاحة (Exit Code: 0)
- ❌ إذا كان أحد البورتات محجوزاً (Exit Code: 1)

### 2. `start-project.ps1`
سكريبت تشغيل المشروع الكامل (Frontend + Backend) مع التحقق التلقائي من البورتات.

**الاستخدام:**
```powershell
.\scripts\start-project.ps1
```

**الميزات:**
- يتحقق تلقائياً من توفر البورتات قبل التشغيل
- يعرض رسالة تحذير إذا كان أحد البورتات محجوزاً
- يوقف عملية التشغيل إذا كانت البورتات محجوزة
- يفتح نافذتين منفصلتين للـ Frontend والـ Backend

## التكوين

جميع إعدادات البورتات موجودة في:
- `.kiro/config/ports.json` - ملف التكوين المركزي
- `frontend/.env` - متغير `VITE_API_URL`
- `frontend/vite.config.ts` - إعدادات الـ proxy
- `frontend/src/services/api.ts` - الـ baseURL الافتراضي

## في حالة حجز البورت

إذا ظهرت رسالة تحذير بأن أحد البورتات محجوز:

1. **معرفة العملية التي تستخدم البورت:**
   ```powershell
   Get-NetTCPConnection -LocalPort 5173 | Select-Object OwningProcess
   Get-NetTCPConnection -LocalPort 8001 | Select-Object OwningProcess
   ```

2. **إيقاف العملية:**
   ```powershell
   Stop-Process -Id <ProcessID>
   ```

3. **إعادة تشغيل المشروع:**
   ```powershell
   .\scripts\start-project.ps1
   ```

## ملاحظات

- تم حذف جميع المراجع القديمة للبورت `8080`
- تم تحديث جميع ملفات التكوين للإشارة إلى البورتات الجديدة
- تم حذف ملفات الـ sessions القديمة التي تحتوي على مراجع للبورتات القديمة
