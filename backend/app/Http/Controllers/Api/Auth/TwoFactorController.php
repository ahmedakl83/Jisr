<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\TwoFactorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TwoFactorController extends Controller
{
    public function __construct(private TwoFactorService $twoFactorService) {}

    public function setup(Request $request): JsonResponse
    {
        $setup = $this->twoFactorService->generateSetup($request->user());

        return response()->json([
            'message'     => 'امسح رمز QR بتطبيق المصادقة',
            'secret'      => $setup['secret'],
            'qr_code_url' => $setup['qr_code_url'],
        ]);
    }

    public function confirm(Request $request): JsonResponse
    {
        $request->validate(['code' => 'required|string|size:6']);

        $result = $this->twoFactorService->confirm($request->user(), $request->code);

        if (!$result['success']) {
            return response()->json(['message' => 'رمز التحقق غير صحيح'], 422);
        }

        return response()->json([
            'message'        => 'تم تفعيل التحقق بخطوتين بنجاح',
            'recovery_codes' => $result['recovery_codes'],
        ]);
    }

    public function disable(Request $request): JsonResponse
    {
        $request->validate([
            'password' => 'required|string',
            'code'     => 'required|string',
        ]);

        $success = $this->twoFactorService->disable(
            $request->user(),
            $request->password,
            $request->code
        );

        if (!$success) {
            return response()->json(['message' => 'كلمة المرور أو رمز التحقق غير صحيح'], 422);
        }

        return response()->json(['message' => 'تم إلغاء تفعيل التحقق بخطوتين']);
    }

    // التحقق من رمز 2FA بعد تسجيل الدخول
    public function challenge(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => 'required|integer|exists:users,id',
            'code'    => 'required|string',
        ]);

        $user = User::findOrFail($data['user_id']);

        if (!$this->twoFactorService->verifyCode($user, $data['code'])) {
            return response()->json(['message' => 'رمز التحقق غير صحيح'], 422);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'message' => 'تم تسجيل الدخول بنجاح',
            'token'   => $token,
            'user'    => $user->load('role'),
        ]);
    }
}
