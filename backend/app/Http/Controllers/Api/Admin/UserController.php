<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::with('role')
            ->when($request->role_id, fn($q) => $q->where('role_id', $request->role_id))
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->search, fn($q) => $q->where(function ($q2) use ($request) {
                $q2->where('name', 'like', '%' . $request->search . '%')
                   ->orWhere('email', 'like', '%' . $request->search . '%')
                   ->orWhere('username', 'like', '%' . $request->search . '%');
            }))
            ->latest()
            ->paginate(20);

        return response()->json($users);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json(['user' => $user->load('role')]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'                  => 'required|string|max:255',
            'email'                 => 'required|email|unique:users,email',
            'password'              => 'required|string|min:8|confirmed',
            'role_id'               => 'required|integer|exists:roles,id',
        ]);

        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => $data['password'],
            'role_id'  => $data['role_id'],
            'status'   => 'نشط',
        ]);

        ActivityLogService::log(
            $request->user(),
            'admin_create_user',
            $request->ip(),
            ['created_user_id' => $user->id, 'email' => $user->email]
        );

        return response()->json(['message' => 'تم إنشاء المستخدم بنجاح', 'user' => $user->load('role')], 201);
    }

    public function suspend(Request $request, User $user): JsonResponse
    {
        if ($user->isAdmin()) {
            return response()->json(['message' => 'لا يمكن تعليق مدير النظام'], 403);
        }

        $user->update(['status' => 'قيد المراجعة']);
        $user->tokens()->delete();

        ActivityLogService::log(
            $request->user(),
            'admin_suspend_user',
            $request->ip(),
            ['suspended_user_id' => $user->id, 'email' => $user->email]
        );

        return response()->json(['message' => 'تم تعليق المستخدم وإبطال جميع جلساته']);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'name'        => 'sometimes|string|max:100',
            'role_id'     => 'sometimes|integer|exists:roles,id',
            'status'      => 'sometimes|in:نشط,محظور,قيد المراجعة',
            'is_verified' => 'sometimes|boolean',
        ]);

        $user->update($data);

        return response()->json(['message' => 'تم تحديث بيانات المستخدم', 'user' => $user->load('role')]);
    }

    public function resetPassword(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'password' => ['required', 'confirmed', \Illuminate\Validation\Rules\Password::min(8)->mixedCase()->numbers()],
        ]);

        $user->update(['password' => $data['password']]);
        // إبطال جميع جلسات المستخدم لإجباره على تسجيل الدخول بالكلمة الجديدة
        $user->tokens()->delete();

        return response()->json(['message' => 'تم تغيير كلمة المرور وإبطال جميع جلسات المستخدم']);
    }

    public function notifyVerification(Request $request, User $user): JsonResponse
    {
        if ($user->is_verified) {
            return response()->json(['message' => 'المستخدم موثق بالفعل'], 422);
        }

        app(\App\Services\NotificationService::class)->create(
            $user,
            'verification_reminder',
            'تذكير بإجراءات التوثيق',
            'يرجى البدء في إجراءات توثيق حسابك لتحصل على مزايا الحساب الموثق. يمكنك رفع وثيقة هويتك من صفحة الإعدادات.'
        );

        return response()->json(['message' => 'تم إرسال إشعار التوثيق للمستخدم']);
    }

    public function ban(User $user): JsonResponse
    {
        if ($user->isAdmin()) {
            return response()->json(['message' => 'لا يمكن حظر مدير النظام'], 403);
        }

        $user->update(['status' => 'محظور']);
        // إبطال جميع tokens النشطة فوراً
        $user->tokens()->delete();

        return response()->json(['message' => 'تم حظر المستخدم وإبطال جميع جلساته']);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        // منع حذف آخر Admin
        if ($user->isAdmin()) {
            $adminCount = User::whereHas('role', fn($q) => $q->where('name', 'مدير النظام'))->count();
            if ($adminCount <= 1) {
                return response()->json(['message' => 'لا يمكن حذف آخر مدير للنظام'], 422);
            }
        }

        // منع حذف النفس
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'لا يمكنك حذف حسابك الخاص'], 422);
        }

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->notifications()->delete();
            $user->activityLogs()->delete();
            $user->delete();
        });

        return response()->json(['message' => 'تم حذف المستخدم وجميع بياناته']);
    }
}
