<?php

namespace Tests\Feature;

use App\Models\Listing;
use App\Models\Role;
use App\Models\User;
use App\Models\Verification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

/**
 * اختبارات خصائص لوحة التحكم الإدارية وإدارة المستخدمين
 * تغطي: المتطلبات 16.1، 17.3
 */
class AdminStatsPropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private Role $adminRole;
    private Role $userRole;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();

        $this->adminRole = Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        $this->userRole  = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);

        $this->admin = User::factory()->create([
            'role_id'     => $this->adminRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 28: إحصائيات لوحة التحكم تعكس البيانات الفعلية (المتطلب 16.1) ─

    /** @test */
    public function property_stats_reflect_actual_database_counts(): void
    {
        // إنشاء بيانات معروفة
        $activeUsers = User::factory()->count(3)->create([
            'role_id' => $this->userRole->id,
            'status'  => 'نشط',
        ]);

        User::factory()->count(2)->create([
            'role_id' => $this->userRole->id,
            'status'  => 'محظور',
        ]);

        Listing::factory()->count(4)->create([
            'status'  => 'نشط',
            'user_id' => $activeUsers[0]->id,
        ]);

        Listing::factory()->count(2)->create([
            'status'  => 'قيد المراجعة',
            'user_id' => $activeUsers[0]->id,
        ]);

        Verification::create([
            'user_id'       => $activeUsers[0]->id,
            'document_type' => 'هوية_وطنية',
            'document_url'  => 'test.jpg',
            'status'        => 'معلق',
        ]);

        Cache::flush(); // مسح الـ cache لضمان البيانات الحديثة

        $response = $this->actingAs($this->admin)->getJson('/api/admin/stats');

        $response->assertStatus(200);
        $stats = $response->json('stats');

        // الخاصية: الإحصائيات يجب أن تعكس البيانات الفعلية
        $totalUsers = User::count(); // admin + 3 active + 2 banned = 6
        $this->assertEquals($totalUsers, $stats['total_users']);

        $activeUsersCount = User::where('status', 'نشط')->count();
        $this->assertEquals($activeUsersCount, $stats['active_users']);

        $this->assertEquals(1, $stats['pending_verifications']);
        $this->assertEquals(4, $stats['active_listings']);
    }

    /** @test */
    public function property_stats_update_when_data_changes(): void
    {
        Cache::flush();

        $initialResponse = $this->actingAs($this->admin)->getJson('/api/admin/stats');
        $initialTotal = $initialResponse->json('stats.total_users');

        // إضافة مستخدم جديد
        User::factory()->create(['role_id' => $this->userRole->id]);

        Cache::flush(); // مسح الـ cache

        $updatedResponse = $this->actingAs($this->admin)->getJson('/api/admin/stats');
        $updatedTotal = $updatedResponse->json('stats.total_users');

        // الخاصية: الإحصائيات يجب أن تتحدث عند تغيير البيانات
        $this->assertEquals($initialTotal + 1, $updatedTotal);
    }

    // ─── الخاصية 29: حظر المستخدم يبطل جميع tokens النشطة (المتطلب 17.3) ────

    /** @test */
    public function property_banning_user_invalidates_all_tokens(): void
    {
        $user = User::factory()->create([
            'role_id'     => $this->userRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        // إنشاء عدة tokens للمستخدم
        $token1 = $user->createToken('device-1')->plainTextToken;
        $token2 = $user->createToken('device-2')->plainTextToken;
        $token3 = $user->createToken('device-3')->plainTextToken;

        $this->assertDatabaseCount('personal_access_tokens', 3);

        // حظر المستخدم
        $response = $this->actingAs($this->admin)
            ->postJson("/api/admin/users/{$user->id}/ban");

        $response->assertStatus(200);

        // الخاصية: جميع الـ tokens يجب أن تُبطل فوراً
        $this->assertDatabaseCount('personal_access_tokens', 0);

        // الخاصية: الـ tokens القديمة لا تعمل بعد الآن
        foreach ([$token1, $token2, $token3] as $token) {
            $this->app->make('auth')->forgetGuards();
            $this->withoutMiddleware(\Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class)
                ->withHeader('Authorization', "Bearer $token")
                ->getJson('/api/me')
                ->assertStatus(401);
        }

        // الخاصية: حالة المستخدم يجب أن تتغير إلى "محظور"
        $user->refresh();
        $this->assertEquals('محظور', $user->status);
    }

    /** @test */
    public function property_cannot_delete_last_admin(): void
    {
        // المدير الوحيد يحاول حذف نفسه
        $response = $this->actingAs($this->admin)
            ->deleteJson("/api/admin/users/{$this->admin->id}");

        // الخاصية: لا يمكن حذف آخر مدير نظام
        $response->assertStatus(422);
        $this->assertDatabaseHas('users', ['id' => $this->admin->id]);
    }

    /** @test */
    public function property_admin_can_delete_regular_user(): void
    {
        $user = User::factory()->create([
            'role_id' => $this->userRole->id,
            'status'  => 'نشط',
        ]);

        $response = $this->actingAs($this->admin)
            ->deleteJson("/api/admin/users/{$user->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    /** @test */
    public function property_user_list_supports_pagination(): void
    {
        // إنشاء 25 مستخدم
        User::factory()->count(25)->create(['role_id' => $this->userRole->id]);

        $response = $this->actingAs($this->admin)->getJson('/api/admin/users');

        $response->assertStatus(200);
        $response->assertJsonStructure(['data', 'current_page', 'per_page', 'total']);

        // الخاصية: يجب أن يكون الـ pagination بـ 20 مستخدم/صفحة
        $this->assertEquals(20, $response->json('per_page'));
    }
}
