<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Verification;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VerificationController extends Controller
{
    public function __construct(private NotificationService $notificationService) {}

    public function index(Request $request): JsonResponse
    {
        $verifications = Verification::with('user')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->latest()
            ->paginate(20);

        return response()->json($verifications);
    }

    public function update(Request $request, Verification $verification): JsonResponse
    {
        $data = $request->validate([
            'action' => 'required|in:approve,reject',
            'reason' => 'required_if:action,reject|nullable|string|max:500',
        ]);

        DB::transaction(function () use ($verification, $data) {
            if ($data['action'] === 'approve') {
                $verification->update(['status' => 'مقبول']);
                $verification->user->update(['is_verified' => true]);

                $this->notificationService->create(
                    $verification->user,
                    'verification_approved',
                    'تم قبول طلب التوثيق',
                    'تهانينا! تم التحقق من هويتك بنجاح'
                );
            } else {
                $verification->update([
                    'status'          => 'مرفوض',
                    'rejection_reason' => $data['reason'],
                ]);

                $this->notificationService->create(
                    $verification->user,
                    'verification_rejected',
                    'تم رفض طلب التوثيق',
                    'تم رفض طلب التوثيق: ' . $data['reason']
                );
            }
        });

        return response()->json(['message' => 'تم تحديث حالة الطلب بنجاح']);
    }
}
