<?php

namespace App\Services;

use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(private OtpService $otpService) {}

    public function register(array $data): User
    {
        $defaultRole = Role::where('name', 'مستخدم')->first();

        $user = User::create([
            'username' => $data['username'],
            'name'     => $data['name'],
            'email'    => $data['email'],
            'phone'    => $data['phone'] ?? null,
            'password' => $data['password'], // hashed via cast
            'role_id'  => $defaultRole?->id,
            'status'   => 'قيد المراجعة',
        ]);

        // إرسال OTP للتحقق من البريد الإلكتروني
        $this->otpService->generate($user, 'email');

        return $user;
    }

    public function login(array $credentials, string $ip, string $userAgent): array
    {
        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['بيانات الدخول غير صحيحة'],
            ]);
        }

        if ($user->status === 'محظور') {
            throw ValidationException::withMessages([
                'email' => ['حسابك محظور. يرجى التواصل مع الدعم'],
            ]);
        }

        // تحديث بيانات آخر دخول
        $user->update([
            'last_login_ip'     => $ip,
            'last_login_device' => substr($userAgent, 0, 255),
        ]);

        // إذا كان 2FA مفعلاً، إعادة علامة تطلب TOTP
        if ($user->hasTwoFactorEnabled()) {
            return [
                'requires_2fa' => true,
                'user_id'      => $user->id,
            ];
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return [
            'requires_2fa' => false,
            'token'        => $token,
            'user'         => $user->load('role'),
        ];
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()->delete();
    }
}
