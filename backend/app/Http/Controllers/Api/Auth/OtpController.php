<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OtpController extends Controller
{
    public function __construct(private OtpService $otpService) {}

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|exists:users,email',
            'code'  => 'required|string|size:6',
            'type'  => 'nullable|string|in:email,sms',
        ]);

        $user = User::where('email', $data['email'])->firstOrFail();
        $type = $data['type'] ?? 'email';

        $this->otpService->verify($user, $data['code'], $type);

        $token = null;
        if ($type === 'email') {
            $token = $user->createToken('api-token')->plainTextToken;
        }

        return response()->json([
            'message' => 'تم التحقق بنجاح',
            'token'   => $token,
            'user'    => $user->load('role'),
        ]);
    }

    public function resend(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|exists:users,email',
            'type'  => 'nullable|string|in:email,sms',
        ]);

        $user = User::where('email', $data['email'])->firstOrFail();
        $type = $data['type'] ?? 'email';

        if (!$this->otpService->canResend($user, $type)) {
            return response()->json([
                'message' => 'يرجى الانتظار 60 ثانية قبل إعادة الإرسال',
            ], 429);
        }

        $this->otpService->generate($user, $type);

        return response()->json(['message' => 'تم إرسال رمز التحقق مجدداً']);
    }
}
