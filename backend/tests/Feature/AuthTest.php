<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // إنشاء الأدوار الأساسية
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
    }

    /** @test */
    public function test_register_creates_user_with_token(): void
    {
        $response = $this->postJson('/api/register', [
            'username' => 'ahmed_test',
            'name' => 'أحمد محمد',
            'email' => 'ahmed@test.com',
            'password' => 'Test@1234',
            'password_confirmation' => 'Test@1234',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['message', 'user']);

        $this->assertDatabaseHas('users', ['email' => 'ahmed@test.com']);
    }

    /** @test */
    public function test_duplicate_email_rejected(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        User::factory()->create(['email' => 'existing@test.com', 'role_id' => $role->id]);

        $response = $this->postJson('/api/register', [
            'name' => 'مستخدم آخر',
            'email' => 'existing@test.com',
            'password' => 'Test@1234',
            'password_confirmation' => 'Test@1234',
        ]);

        $response->assertStatus(422);
    }

    /** @test */
    public function test_weak_password_rejected(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'أحمد',
            'email' => 'test@test.com',
            'password' => '12345678',
            'password_confirmation' => '12345678',
        ]);

        $response->assertStatus(422);
    }

    /** @test */
    public function test_login_returns_token(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $user = User::factory()->create([
            'email' => 'user@test.com',
            'password' => bcrypt('Test@1234'),
            'role_id' => $role->id,
            'is_verified' => true,
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'user@test.com',
            'password' => 'Test@1234',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['token', 'user']);
    }

    /** @test */
    public function test_logout_invalidates_token(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $user = User::factory()->create([
            'role_id' => $role->id,
            'is_verified' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer $token")
            ->postJson('/api/logout');

        $response->assertStatus(200);

        // التحقق من أن الـ token حُذف من قاعدة البيانات
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    /** @test */
    public function test_password_is_hashed_in_database(): void
    {
        $this->postJson('/api/register', [
            'username' => 'hash_user',
            'name' => 'مستخدم',
            'email' => 'hash@test.com',
            'password' => 'Test@1234',
            'password_confirmation' => 'Test@1234',
        ]);

        $user = User::where('email', 'hash@test.com')->first();
        $this->assertNotNull($user);
        $this->assertNotEquals('Test@1234', $user->password);
        $this->assertTrue(password_verify('Test@1234', $user->password));
    }
}
