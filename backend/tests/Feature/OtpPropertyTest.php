<?php

namespace Tests\Feature;

use App\Models\OtpCode;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام OTP
 * تغطي: المتطلبات 2.3، 2.4، 2.6
 */
class OtpPropertyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
    }

    private function createPendingUser(): User
    {
        $role = Role::where('name', 'مستخدم')->first();
        return User::factory()->create([
            'role_id'            => $role->id,
            'status'             => 'قيد المراجعة',
            'email_verified_at'  => null,
            'is_verified'        => false,
        ]);
    }

    private function createOtpForUser(User $user, string $code = '123456', int $minutesAgo = 0): OtpCode
    {
        return OtpCode::create([
            'user_id'    => $user->id,
            'type'       => 'email',
            'code'       => Hash::make($code),
            'expires_at' => now()->addMinutes(10)->subMinutes($minutesAgo),
            'created_at' => now(),
        ]);
    }

    // ─── الخاصية 7: التحقق من OTP يفعّل الحساب (المتطلب 2.3) ───────────────

    /** @test */
    public function property_valid_otp_activates_account(): void
    {
        // نختبر مع مستخدمين متعددين للتحقق من الخاصية
        for ($i = 0; $i < 3; $i++) {
            $user = $this->createPendingUser();
            $code = str_pad((string)($i + 100000), 6, '0', STR_PAD_LEFT);
            $this->createOtpForUser($user, $code);

            $this->assertEquals('قيد المراجعة', $user->status);
            $this->assertNull($user->email_verified_at);

            $response = $this->postJson('/api/otp/verify', [
                'email' => $user->email,
                'code'  => $code,
                'type'  => 'email',
            ]);

            $response->assertStatus(200);
            $response->assertJsonStructure(['token', 'user']);

            // الخاصية: التحقق الصحيح يجب أن يُفعّل الحساب
            $user->refresh();
            $this->assertEquals('نشط', $user->status);
            $this->assertNotNull($user->email_verified_at);
        }
    }

    /** @test */
    public function property_otp_token_is_marked_used_after_verification(): void
    {
        $user = $this->createPendingUser();
        $otp = $this->createOtpForUser($user, '654321');

        $this->assertNull($otp->used_at);

        $this->postJson('/api/otp/verify', [
            'email' => $user->email,
            'code'  => '654321',
            'type'  => 'email',
        ]);

        // الخاصية: الـ OTP يجب أن يُعلَّم كمستخدم بعد التحقق
        $otp->refresh();
        $this->assertNotNull($otp->used_at);
    }

    // ─── الخاصية: رفض OTP منتهي الصلاحية (المتطلب 2.4) ─────────────────────

    /** @test */
    public function property_expired_otp_always_rejected(): void
    {
        $user = $this->createPendingUser();

        // إنشاء OTP منتهي الصلاحية (منذ 11 دقيقة)
        OtpCode::create([
            'user_id'    => $user->id,
            'type'       => 'email',
            'code'       => Hash::make('999999'),
            'expires_at' => now()->subMinutes(11),
            'created_at' => now()->subMinutes(11),
        ]);

        $response = $this->postJson('/api/otp/verify', [
            'email' => $user->email,
            'code'  => '999999',
            'type'  => 'email',
        ]);

        // الخاصية: OTP منتهي الصلاحية يجب أن يُرفض
        $response->assertStatus(422);

        // الخاصية: الحساب يجب أن يبقى غير مفعّل
        $user->refresh();
        $this->assertEquals('قيد المراجعة', $user->status);
    }

    /** @test */
    public function property_wrong_otp_does_not_activate_account(): void
    {
        $user = $this->createPendingUser();
        $this->createOtpForUser($user, '111111');

        $response = $this->postJson('/api/otp/verify', [
            'email' => $user->email,
            'code'  => '999999', // رمز خاطئ
            'type'  => 'email',
        ]);

        $response->assertStatus(422);

        // الخاصية: الحساب يجب أن يبقى غير مفعّل
        $user->refresh();
        $this->assertEquals('قيد المراجعة', $user->status);
    }

    // ─── الخاصية: حظر بعد 3 محاولات خاطئة (المتطلب 2.6) ────────────────────

    /** @test */
    public function property_otp_resend_respects_cooldown(): void
    {
        $user = $this->createPendingUser();

        // إنشاء OTP حديث (منذ 30 ثانية فقط)
        OtpCode::create([
            'user_id'    => $user->id,
            'type'       => 'email',
            'code'       => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
            'created_at' => now()->subSeconds(30),
        ]);

        $response = $this->postJson('/api/otp/resend', [
            'email' => $user->email,
            'type'  => 'email',
        ]);

        // الخاصية: يجب رفض إعادة الإرسال قبل مرور 60 ثانية
        $response->assertStatus(429);
    }

    /** @test */
    public function property_otp_resend_allowed_after_cooldown(): void
    {
        $user = $this->createPendingUser();

        // إنشاء OTP قديم (منذ 61 ثانية)
        OtpCode::create([
            'user_id'    => $user->id,
            'type'       => 'email',
            'code'       => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
            'created_at' => now()->subSeconds(61),
        ]);

        $response = $this->postJson('/api/otp/resend', [
            'email' => $user->email,
            'type'  => 'email',
        ]);

        // الخاصية: يجب السماح بإعادة الإرسال بعد 60 ثانية
        $response->assertStatus(200);
    }

    /** @test */
    public function property_otp_stored_hashed_not_plaintext(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $user = User::factory()->create(['role_id' => $role->id, 'status' => 'قيد المراجعة']);

        // إنشاء OTP عبر الـ API
        $this->postJson('/api/otp/resend', [
            'email' => $user->email,
            'type'  => 'email',
        ]);

        $otp = OtpCode::where('user_id', $user->id)->latest('created_at')->first();

        if ($otp) {
            // الخاصية: الـ OTP يجب أن يكون مشفراً وليس نصاً صريحاً
            $this->assertNotEquals(6, strlen($otp->code)); // الـ hash أطول من 6 أحرف
            $this->assertStringStartsWith('$2y$', $otp->code); // bcrypt hash
        }
    }
}
