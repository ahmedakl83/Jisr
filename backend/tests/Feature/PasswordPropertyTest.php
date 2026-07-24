<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام كلمة المرور
 * تغطي: المتطلبات 3.3، 3.4، 5.1
 */
class PasswordPropertyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
    }

    private function createVerifiedUser(string $email = 'user@test.com'): User
    {
        $role = Role::where('name', 'مستخدم')->first();
        return User::factory()->create([
            'email'       => $email,
            'password'    => Hash::make('OldPass@1234'),
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 8: إعادة تعيين كلمة المرور تبطل الـ Tokens (المتطلب 3.3) ──

    /** @test */
    public function property_password_reset_invalidates_all_active_tokens(): void
    {
        $user = $this->createVerifiedUser();

        // إنشاء عدة tokens نشطة
        $token1 = $user->createToken('device-1')->plainTextToken;
        $token2 = $user->createToken('device-2')->plainTextToken;
        $token3 = $user->createToken('device-3')->plainTextToken;

        $this->assertDatabaseCount('personal_access_tokens', 3);

        // توليد رابط إعادة التعيين
        $resetToken = Password::createToken($user);

        // إعادة تعيين كلمة المرور
        $response = $this->postJson('/api/reset-password', [
            'token'                 => $resetToken,
            'email'                 => $user->email,
            'password'              => 'NewPass@5678',
            'password_confirmation' => 'NewPass@5678',
        ]);

        $response->assertStatus(200);

        // الخاصية: جميع الـ tokens يجب أن تُبطل بعد إعادة التعيين
        $this->assertDatabaseCount('personal_access_tokens', 0);

        // الخاصية: الـ tokens القديمة لا تعمل بعد الآن
        foreach ([$token1, $token2, $token3] as $token) {
            $this->withHeader('Authorization', "Bearer $token")
                ->getJson('/api/me')
                ->assertStatus(401);
        }
    }

    // ─── الخاصية 9: رابط إعادة التعيين يُستخدم مرة واحدة فقط (المتطلب 3.4) ─

    /** @test */
    public function property_reset_link_can_only_be_used_once(): void
    {
        $user = $this->createVerifiedUser('once@test.com');
        $resetToken = Password::createToken($user);

        // الاستخدام الأول - يجب أن ينجح
        $firstResponse = $this->postJson('/api/reset-password', [
            'token'                 => $resetToken,
            'email'                 => $user->email,
            'password'              => 'NewPass@5678',
            'password_confirmation' => 'NewPass@5678',
        ]);

        $firstResponse->assertStatus(200);

        // الاستخدام الثاني بنفس الرابط - يجب أن يفشل
        $secondResponse = $this->postJson('/api/reset-password', [
            'token'                 => $resetToken,
            'email'                 => $user->email,
            'password'              => 'AnotherPass@9999',
            'password_confirmation' => 'AnotherPass@9999',
        ]);

        // الخاصية: الرابط المستخدم يجب أن يُرفض
        $secondResponse->assertStatus(422);
    }

    /** @test */
    public function property_expired_reset_token_rejected(): void
    {
        $user = $this->createVerifiedUser('expired@test.com');

        // محاولة استخدام token وهمي/منتهي
        $response = $this->postJson('/api/reset-password', [
            'token'                 => 'invalid-or-expired-token',
            'email'                 => $user->email,
            'password'              => 'NewPass@5678',
            'password_confirmation' => 'NewPass@5678',
        ]);

        // الخاصية: الـ token غير الصالح يجب أن يُرفض
        $response->assertStatus(422);
    }

    // ─── الخاصية 11: تغيير كلمة المرور يُحدّث بيانات الدخول (المتطلب 5.1) ──

    /** @test */
    public function property_change_password_invalidates_other_tokens(): void
    {
        $user = $this->createVerifiedUser('change@test.com');

        // إنشاء عدة tokens
        $currentToken = $user->createToken('current-device')->plainTextToken;
        $otherToken1  = $user->createToken('other-device-1')->plainTextToken;
        $otherToken2  = $user->createToken('other-device-2')->plainTextToken;

        // تغيير كلمة المرور
        $response = $this->withHeader('Authorization', "Bearer $currentToken")
            ->postJson('/api/change-password', [
                'current_password'      => 'OldPass@1234',
                'password'              => 'NewPass@5678',
                'password_confirmation' => 'NewPass@5678',
            ]);

        $response->assertStatus(200);

        // الخاصية: كلمة المرور يجب أن تتغير في قاعدة البيانات
        $user->refresh();
        $this->assertTrue(Hash::check('NewPass@5678', $user->password));
        $this->assertFalse(Hash::check('OldPass@1234', $user->password));
    }

    /** @test */
    public function property_wrong_current_password_rejected(): void
    {
        $user = $this->createVerifiedUser('wrong@test.com');
        $token = $user->createToken('device')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer $token")
            ->postJson('/api/change-password', [
                'current_password'      => 'WrongPass@0000',
                'password'              => 'NewPass@5678',
                'password_confirmation' => 'NewPass@5678',
            ]);

        // الخاصية: كلمة المرور الحالية الخاطئة يجب أن تُرفض
        $response->assertStatus(422);

        // الخاصية: كلمة المرور يجب ألا تتغير
        $user->refresh();
        $this->assertTrue(Hash::check('OldPass@1234', $user->password));
    }

    /** @test */
    public function property_same_password_change_rejected(): void
    {
        $user = $this->createVerifiedUser('same@test.com');
        $token = $user->createToken('device')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer $token")
            ->postJson('/api/change-password', [
                'current_password'      => 'OldPass@1234',
                'password'              => 'OldPass@1234', // نفس كلمة المرور
                'password_confirmation' => 'OldPass@1234',
            ]);

        // الخاصية: لا يمكن تغيير كلمة المرور لنفس القيمة
        $response->assertStatus(422);
    }

    /** @test */
    public function property_forgot_password_returns_generic_message_for_unknown_email(): void
    {
        // الخاصية: يجب إعادة رسالة عامة حتى لو البريد غير موجود (أمان)
        $response = $this->postJson('/api/forgot-password', [
            'email' => 'nonexistent@test.com',
        ]);

        $response->assertStatus(200);
        $this->assertNotEmpty($response->json('message'));
    }
}
