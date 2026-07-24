<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Verification;
use App\Services\NotificationService;
use App\Services\StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VerificationController extends Controller
{
    public function __construct(
        private StorageService $storageService,
        private NotificationService $notificationService,
    ) {}

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        // منع تقديم أكثر من طلب نشط
        $activeRequest = Verification::where('user_id', $user->id)
            ->whereIn('status', ['معلق', 'قيد المراجعة'])
            ->exists();

        if ($activeRequest) {
            return response()->json(['message' => 'لديك طلب توثيق نشط بالفعل'], 422);
        }

        $request->validate([
            'avatar'        => 'required|file|mimes:jpg,jpeg,png|max:3072',
            'document'      => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
            'document_type' => 'required|string|in:هوية_وطنية,جواز_سفر,إقامة,رخصة_قيادة,وثيقة_أخرى',
        ]);

        $avatarUrl   = $this->storageService->upload($request->file('avatar'), 'avatars');
        $documentUrl = $this->storageService->upload($request->file('document'), 'documents');

        $verification = Verification::create([
            'user_id'       => $user->id,
            'document_type' => $request->document_type,
            'avatar_url'    => $avatarUrl,
            'document_url'  => $documentUrl,
            'status'        => 'معلق',
        ]);

        // تحديث الصورة الشخصية للمستخدم مؤقتاً
        $user->update(['avatar_url' => $avatarUrl]);

        // إشعار جميع المديرين بوجود طلب توثيق جديد
        $admins = User::whereHas('role', fn($q) => $q->where('name', 'مدير النظام'))->get();
        foreach ($admins as $admin) {
            $this->notificationService->create(
                $admin,
                'new_verification_request',
                'طلب توثيق جديد',
                "المستخدم {$user->name} قدّم طلب توثيق جديد ويحتاج مراجعتك"
            );
        }

        return response()->json([
            'message'      => 'تم تقديم طلب التوثيق بنجاح، سيتم مراجعته قريباً',
            'verification' => $verification,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $verifications = Verification::where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json(['verifications' => $verifications]);
    }
}
