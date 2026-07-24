<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use PragmaRX\Google2FA\Google2FA;

class TwoFactorService
{
    private Google2FA $google2fa;

    public function __construct()
    {
        $this->google2fa = new Google2FA();
    }

    public function generateSetup(User $user): array
    {
        $secret = $this->google2fa->generateSecretKey();

        // حفظ المفتاح مؤقتاً (غير مؤكد بعد)
        $user->update(['two_factor_secret' => encrypt($secret)]);

        $qrCodeUrl = $this->google2fa->getQRCodeUrl(
            config('app.name', 'جسر'),
            $user->email,
            $secret
        );

        return [
            'secret'      => $secret,
            'qr_code_url' => $qrCodeUrl,
        ];
    }

    public function confirm(User $user, string $code): array
    {
        $secret = decrypt($user->two_factor_secret);

        if (!$this->google2fa->verifyKey($secret, $code)) {
            return ['success' => false];
        }

        $recoveryCodes = $this->generateRecoveryCodes();

        $user->update([
            'two_factor_confirmed_at'   => now(),
            'two_factor_recovery_codes' => $recoveryCodes,
        ]);

        return [
            'success'        => true,
            'recovery_codes' => $recoveryCodes,
        ];
    }

    public function disable(User $user, string $password, string $code): bool
    {
        if (!\Illuminate\Support\Facades\Hash::check($password, $user->password)) {
            return false;
        }

        $secret = decrypt($user->two_factor_secret);

        if (!$this->google2fa->verifyKey($secret, $code)) {
            return false;
        }

        $user->update([
            'two_factor_secret'         => null,
            'two_factor_confirmed_at'   => null,
            'two_factor_recovery_codes' => null,
        ]);

        return true;
    }

    public function verifyCode(User $user, string $code): bool
    {
        if (!$user->hasTwoFactorEnabled()) {
            return false;
        }

        $secret = decrypt($user->two_factor_secret);

        // التحقق من رمز TOTP
        if ($this->google2fa->verifyKey($secret, $code)) {
            return true;
        }

        // التحقق من رموز الاسترداد
        return $this->verifyRecoveryCode($user, $code);
    }

    private function verifyRecoveryCode(User $user, string $code): bool
    {
        $codes = $user->two_factor_recovery_codes ?? [];

        foreach ($codes as $index => $recoveryCode) {
            if (hash_equals($recoveryCode, $code)) {
                // حذف الرمز المستخدم
                unset($codes[$index]);
                $user->update(['two_factor_recovery_codes' => array_values($codes)]);
                return true;
            }
        }

        return false;
    }

    private function generateRecoveryCodes(): array
    {
        return Collection::times(10, fn() => Str::random(10))->toArray();
    }
}
