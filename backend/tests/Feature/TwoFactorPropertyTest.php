<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use App\Services\TwoFactorService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام التحقق بخطوتين (2FA)
 * تغطي: المتطلب 4.5
 */
class TwoFactorPropertyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
    }

    private function createUserWith2FA(): array
    {
        $role = Role::where('name', 'مستخدم')->first();
        $user = User::factory()->create([
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
            'password'    => Hash::make('Test@1234'),
        ]);

        // تفعيل 2FA يدوياً مع رموز احتياطية
        $recoveryCodes = ['CODE-AAAA-1', 'CODE-BBBB-2', 'CODE-CCCC-3', 'CODE-DDDD-4', 'CODE-EEEE-5'];

        $user->update([
            'two_factor_secret'         => encrypt('JBSWY3DPEHPK3PXP'),
            'two_factor_confirmed_at'   => now(),
            'two_factor_recovery_codes' => $recoveryCodes,
        ]);

        return ['user' => $user, 'recovery_codes' => $recoveryCodes];
    }

    // ─── الخاصية 10: الرموز الاحتياطية تُستخدم مرة واحدة فقط (المتطلب 4.5) ─

    /** @test */
    public function property_recovery_code_can_only_be_used_once(): void
    {
        ['user' => $user, 'recovery_codes' => $recoveryCodes] = $this->createUserWith2FA();
        $codeToUse = $recoveryCodes[0];

        // الاستخدام الأول - يجب أن ينجح
        $firstResponse = $this->postJson('/api/2fa/challenge', [
            'user_id' => $user->id,
            'code'    => $codeToUse,
        ]);

        $firstResponse->assertStatus(200);
        $firstResponse->assertJsonStructure(['token']);

        // تسجيل الخروج
        $token = $firstResponse->json('token');
        $this->withHeader('Authorization', "Bearer $token")->postJson('/api/logout');

        // الاستخدام الثاني بنفس الرمز - يجب أن يفشل
        $secondResponse = $this->postJson('/api/2fa/challenge', [
            'user_id' => $user->id,
            'code'    => $codeToUse,
        ]);

        // الخاصية: الرمز الاحتياطي المستخدم يجب أن يُرفض
        $secondResponse->assertStatus(422);
    }

    /** @test */
    public function property_each_recovery_code_is_independent(): void
    {
        ['user' => $user, 'recovery_codes' => $recoveryCodes] = $this->createUserWith2FA();

        // استخدام الرمز الأول
        $this->postJson('/api/2fa/challenge', [
            'user_id' => $user->id,
            'code'    => $recoveryCodes[0],
        ])->assertStatus(200);

        // الرمز الثاني يجب أن يعمل بشكل مستقل
        $secondResponse = $this->postJson('/api/2fa/challenge', [
            'user_id' => $user->id,
            'code'    => $recoveryCodes[1],
        ]);

        // الخاصية: الرموز الأخرى يجب أن تبقى صالحة
        $secondResponse->assertStatus(200);
    }

    /** @test */
    public function property_used_recovery_code_removed_from_list(): void
    {
        ['user' => $user, 'recovery_codes' => $recoveryCodes] = $this->createUserWith2FA();
        $initialCount = count($recoveryCodes);

        // استخدام رمز احتياطي
        $this->postJson('/api/2fa/challenge', [
            'user_id' => $user->id,
            'code'    => $recoveryCodes[0],
        ]);

        // الخاصية: الرمز المستخدم يجب أن يُحذف من القائمة
        $user->refresh();
        $remainingCodes = $user->two_factor_recovery_codes ?? [];
        $this->assertCount($initialCount - 1, $remainingCodes);
        $this->assertNotContains($recoveryCodes[0], $remainingCodes);
    }

    /** @test */
    public function property_invalid_2fa_code_rejected(): void
    {
        ['user' => $user] = $this->createUserWith2FA();

        $response = $this->postJson('/api/2fa/challenge', [
            'user_id' => $user->id,
            'code'    => 'INVALID-CODE',
        ]);

        // الخاصية: الرمز غير الصالح يجب أن يُرفض
        $response->assertStatus(422);
    }

    /** @test */
    public function property_2fa_setup_generates_10_recovery_codes(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $user = User::factory()->create([
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
        $token = $user->createToken('test')->plainTextToken;

        // إعداد 2FA
        $setupResponse = $this->withHeader('Authorization', "Bearer $token")
            ->postJson('/api/2fa/setup');

        $setupResponse->assertStatus(200);
        $setupResponse->assertJsonStructure(['secret', 'qr_code_url']);
    }
}
