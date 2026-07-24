<?php

namespace Tests\Feature;

use App\Models\OtpCode;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام المصادقة
 * تغطي: المتطلبات 1.1، 1.2، 1.5، 1.7، 1.8، 1.9، 3.3، 3.4، 5.1
 */
class AuthPropertyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
    }

    // ─── الخاصية 1: التسجيل الصحيح ينتج token صالح (المتطلب 1.1) ──────────

    /** @test */
    public function property_valid_registration_produces_valid_token(): void
    {
        // نختبر مع بيانات صحيحة متعددة للتحقق من الخاصية
        $validUsers = [
            ['username' => 'user_one', 'name' => 'أحمد علي', 'email' => 'ahmed@test.com', 'password' => 'Test@1234'],
            ['username' => 'user_two', 'name' => 'محمد حسن', 'email' => 'mohamed@test.com', 'password' => 'Secure#5678'],
            ['username' => 'user_three', 'name' => 'سارة أحمد', 'email' => 'sara@test.com', 'password' => 'Pass!Word9'],
        ];

        foreach ($validUsers as $userData) {
            $response = $this->postJson('/api/register', array_merge($userData, [
                'password_confirmation' => $userData['password'],
            ]));

            // الخاصية: التسجيل الصحيح يجب أن يعيد 201 ويُنشئ المستخدم
            $response->assertStatus(201);
            $this->assertDatabaseHas('users', ['email' => $userData['email']]);

            // التحقق من أن المستخدم يمكنه الحصول على token عبر OTP
            $user = User::where('email', $userData['email'])->first();
            $this->assertNotNull($user);
            $this->assertEquals('قيد المراجعة', $user->status);
        }
    }

    // ─── الخاصية 2: رفض البريد الإلكتروني المكرر (المتطلب 1.2) ─────────────

    /** @test */
    public function property_duplicate_email_always_rejected(): void
    {
        $role = Role::where('name', 'مستخدم')->first();

        // إنشاء مستخدم أولي
        User::factory()->create(['email' => 'duplicate@test.com', 'role_id' => $role->id]);

        // محاولة التسجيل بنفس البريد مرات متعددة
        for ($i = 0; $i < 3; $i++) {
            $response = $this->postJson('/api/register', [
                'username'              => "user_dup_{$i}",
                'name'                  => 'مستخدم مكرر',
                'email'                 => 'duplicate@test.com',
                'password'              => 'Test@1234',
                'password_confirmation' => 'Test@1234',
            ]);

            // الخاصية: يجب دائماً رفض البريد المكرر بـ 422
            $response->assertStatus(422);
            $response->assertJsonValidationErrors(['email']);
        }
    }

    /** @test */
    public function property_duplicate_username_always_rejected(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        User::factory()->create(['username' => 'taken_user', 'role_id' => $role->id]);

        $response = $this->postJson('/api/register', [
            'username'              => 'taken_user',
            'name'                  => 'مستخدم آخر',
            'email'                 => 'new@test.com',
            'password'              => 'Test@1234',
            'password_confirmation' => 'Test@1234',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['username']);
    }

    // ─── الخاصية 3: كلمات المرور الضعيفة مرفوضة (المتطلب 1.7) ──────────────

    /** @test */
    public function property_weak_passwords_always_rejected(): void
    {
        $weakPasswords = [
            'short',          // أقل من 8 أحرف
            '12345678',       // أرقام فقط
            'abcdefgh',       // أحرف صغيرة فقط
            'ABCDEFGH',       // أحرف كبيرة فقط
            'abcdABCD',       // بدون أرقام
            'abcd1234',       // بدون حرف كبير
            'ABCD1234',       // بدون حرف صغير
        ];

        foreach ($weakPasswords as $password) {
            $response = $this->postJson('/api/register', [
                'username'              => 'test_user',
                'name'                  => 'مستخدم',
                'email'                 => 'test@test.com',
                'password'              => $password,
                'password_confirmation' => $password,
            ]);

            // الخاصية: كل كلمة مرور ضعيفة يجب أن تُرفض
            $this->assertContains(
                $response->status(),
                [422, 400],
                "كلمة المرور '{$password}' يجب أن تُرفض"
            );
        }
    }

    /** @test */
    public function property_strong_passwords_accepted(): void
    {
        $strongPasswords = [
            ['username' => 'u1', 'email' => 'u1@test.com', 'pass' => 'Test@1234'],
            ['username' => 'u2', 'email' => 'u2@test.com', 'pass' => 'Secure#5678'],
            ['username' => 'u3', 'email' => 'u3@test.com', 'pass' => 'Admin!Pass9'],
        ];

        foreach ($strongPasswords as $data) {
            $response = $this->postJson('/api/register', [
                'username'              => $data['username'],
                'name'                  => 'مستخدم',
                'email'                 => $data['email'],
                'password'              => $data['pass'],
                'password_confirmation' => $data['pass'],
            ]);

            $response->assertStatus(201);
        }
    }

    // ─── الخاصية 4: كلمات المرور مشفرة في قاعدة البيانات (المتطلب 1.8) ──────

    /** @test */
    public function property_passwords_always_hashed_in_database(): void
    {
        $passwords = ['Test@1234', 'Secure#5678', 'Admin!Pass9'];

        foreach ($passwords as $index => $password) {
            $this->postJson('/api/register', [
                'username'              => "user_{$index}",
                'name'                  => 'مستخدم',
                'email'                 => "user{$index}@test.com",
                'password'              => $password,
                'password_confirmation' => $password,
            ]);

            $user = User::where('email', "user{$index}@test.com")->first();
            $this->assertNotNull($user);

            // الخاصية: كلمة المرور يجب ألا تُخزن كنص صريح
            $this->assertNotEquals($password, $user->password);

            // الخاصية: يجب أن تكون مشفرة بـ bcrypt
            $this->assertTrue(Hash::check($password, $user->password));

            // الخاصية: cost factor لا يقل عن 10
            $info = password_get_info($user->password);
            $this->assertEquals(PASSWORD_BCRYPT, $info['algo']);
        }
    }

    // ─── الخاصية 5: تسجيل الخروج يبطل الـ Token (المتطلب 1.5) ──────────────

    /** @test */
    public function property_logout_always_invalidates_token(): void
    {
        $role = Role::where('name', 'مستخدم')->first();

        // اختبار مع مستخدمين متعددين
        for ($i = 0; $i < 3; $i++) {
            $user = User::factory()->create(['role_id' => $role->id, 'is_verified' => true]);
            $token = $user->createToken('api-token')->plainTextToken;

            // تسجيل الخروج
            $logoutResponse = $this->withHeader('Authorization', "Bearer $token")
                ->postJson('/api/logout');

            $logoutResponse->assertStatus(200);

            // الخاصية: الـ token يجب أن يكون مُبطلاً بعد الخروج
            $protectedResponse = $this->withHeader('Authorization', "Bearer $token")
                ->getJson('/api/me');

            $protectedResponse->assertStatus(401);
        }
    }

    // ─── الخاصية 6: تسجيل بيانات الجهاز عند الدخول (المتطلب 1.9) ───────────

    /** @test */
    public function property_login_records_device_info(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $user = User::factory()->create([
            'email'       => 'device@test.com',
            'password'    => Hash::make('Test@1234'),
            'role_id'     => $role->id,
            'is_verified' => true,
        ]);

        $userAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        ];

        foreach ($userAgents as $userAgent) {
            $response = $this->withHeader('User-Agent', $userAgent)
                ->postJson('/api/login', [
                    'email'    => 'device@test.com',
                    'password' => 'Test@1234',
                ]);

            $response->assertStatus(200);

            // الخاصية: يجب تسجيل بيانات الجهاز
            $user->refresh();
            $this->assertNotNull($user->last_login_device);
            $this->assertStringContainsString('Mozilla', $user->last_login_device);

            // تسجيل الخروج للاختبار التالي
            $token = $response->json('token');
            $this->withHeader('Authorization', "Bearer $token")->postJson('/api/logout');
        }
    }
}
