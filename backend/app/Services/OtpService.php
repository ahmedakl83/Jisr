<?php

namespace App\Services;

use App\Jobs\SendOtpEmail;
use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class OtpService
{
    private const EXPIRY_MINUTES  = 10;
    private const RESEND_COOLDOWN = 60; // ثانية

    public function generate(User $user, string $type = 'email'): OtpCode
    {
        // إلغاء الرموز السابقة غير المستخدمة
        OtpCode::where('user_id', $user->id)
            ->where('type', $type)
            ->whereNull('used_at')
            ->delete();

        // في بيئة التطوير: استخدام رمز ثابت 123456 لتسهيل الاختبار
        // في الإنتاج: رمز عشوائي آمن
        $code = app()->environment('local')
            ? '123456'
            : str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        $otp = OtpCode::create([
            'user_id'    => $user->id,
            'type'       => $type,
            'code'       => Hash::make($code),
            'expires_at' => now()->addMinutes(self::EXPIRY_MINUTES),
        ]);

        // إرسال OTP عبر البريد الإلكتروني (في الإنتاج فقط)
        if (!app()->environment('local')) {
            SendOtpEmail::dispatch($user, $code);
        }

        return $otp;
    }

    public function verify(User $user, string $code, string $type = 'email'): bool
    {
        $otp = OtpCode::where('user_id', $user->id)
            ->where('type', $type)
            ->whereNull('used_at')
            ->latest('created_at')
            ->first();

        if (!$otp) {
            throw ValidationException::withMessages([
                'code' => ['لا يوجد رمز تحقق نشط'],
            ]);
        }

        if ($otp->isExpired()) {
            throw ValidationException::withMessages([
                'code' => ['انتهت صلاحية رمز التحقق'],
            ]);
        }

        if (!Hash::check($code, $otp->code)) {
            throw ValidationException::withMessages([
                'code' => ['رمز التحقق غير صحيح'],
            ]);
        }

        $otp->update(['used_at' => now()]);

        // تفعيل الحساب عند التحقق من البريد
        if ($type === 'email') {
            $user->update([
                'email_verified_at' => now(),
                'status'            => 'نشط',
            ]);
        }

        return true;
    }

    public function canResend(User $user, string $type = 'email'): bool
    {
        $lastOtp = OtpCode::where('user_id', $user->id)
            ->where('type', $type)
            ->whereNull('used_at')
            ->latest('created_at')
            ->first();

        if (!$lastOtp) {
            return true;
        }

        return $lastOtp->created_at->addSeconds(self::RESEND_COOLDOWN)->isPast();
    }
}
