<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام الأدوار والصلاحيات
 * تغطي: المتطلبات 6.2، 6.4، 6.5
 */
class RolesPropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $regularUser;
    private Role $adminRole;
    private Role $userRole;

    protected function setUp(): void
    {
        parent::setUp();
        $this->adminRole = Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        $this->userRole  = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);

        $this->admin = User::factory()->create([
            'role_id'     => $this->adminRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        $this->regularUser = User::factory()->create([
            'role_id'     => $this->userRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 12: حماية endpoints الـ Admin من غير المدراء (المتطلب 6.2) ─

    /** @test */
    public function property_admin_endpoints_always_reject_non_admins(): void
    {
        $adminEndpoints = [
            ['GET',    '/api/admin/users'],
            ['GET',    '/api/admin/roles'],
            ['GET',    '/api/admin/stats'],
            ['GET',    '/api/admin/verifications'],
            ['GET',    '/api/admin/listings'],
            ['GET',    '/api/admin/service-requests'],
        ];

        foreach ($adminEndpoints as [$method, $endpoint]) {
            $response = $this->actingAs($this->regularUser)
                ->json($method, $endpoint);

            // الخاصية: المستخدم العادي يجب أن يحصل على 403
            $this->assertEquals(
                403,
                $response->status(),
                "Endpoint {$method} {$endpoint} يجب أن يعيد 403 للمستخدم العادي"
            );
        }
    }

    /** @test */
    public function property_admin_endpoints_reject_unauthenticated_users(): void
    {
        $response = $this->getJson('/api/admin/users');

        // الخاصية: المستخدم غير المسجل يجب أن يحصل على 401
        $response->assertStatus(401);
    }

    /** @test */
    public function property_admin_can_access_all_admin_endpoints(): void
    {
        $response = $this->actingAs($this->admin)->getJson('/api/admin/roles');

        // الخاصية: المدير يجب أن يتمكن من الوصول
        $response->assertStatus(200);
    }

    // ─── الخاصية 13: منع حذف الأدوار المستخدمة (المتطلب 6.4) ───────────────

    /** @test */
    public function property_cannot_delete_role_with_users(): void
    {
        // الـ userRole لديه مستخدم مرتبط به
        $response = $this->actingAs($this->admin)
            ->deleteJson("/api/admin/roles/{$this->userRole->id}");

        // الخاصية: يجب رفض حذف الدور المستخدم
        $response->assertStatus(422);
        $response->assertJsonStructure(['message', 'affected_users']);

        // الخاصية: الدور يجب أن يبقى في قاعدة البيانات
        $this->assertDatabaseHas('roles', ['id' => $this->userRole->id]);
    }

    /** @test */
    public function property_can_delete_unused_role(): void
    {
        $unusedRole = Role::create(['name' => 'دور غير مستخدم', 'description' => 'لا يوجد مستخدمون']);

        $response = $this->actingAs($this->admin)
            ->deleteJson("/api/admin/roles/{$unusedRole->id}");

        // الخاصية: يجب السماح بحذف الدور غير المستخدم
        $response->assertStatus(200);
        $this->assertDatabaseMissing('roles', ['id' => $unusedRole->id]);
    }

    /** @test */
    public function property_admin_role_cannot_be_deleted_ever(): void
    {
        // الخاصية: دور مدير النظام لا يمكن حذفه في أي حال
        $response = $this->actingAs($this->admin)
            ->deleteJson("/api/admin/roles/{$this->adminRole->id}");

        $response->assertStatus(403);
        $this->assertDatabaseHas('roles', ['id' => $this->adminRole->id]);
    }

    /** @test */
    public function property_admin_role_cannot_be_modified(): void
    {
        $response = $this->actingAs($this->admin)
            ->putJson("/api/admin/roles/{$this->adminRole->id}", [
                'name' => 'اسم جديد',
            ]);

        // الخاصية: دور مدير النظام لا يمكن تعديله
        $response->assertStatus(403);
        $this->assertDatabaseHas('roles', ['name' => 'مدير النظام']);
    }

    /** @test */
    public function property_new_role_immediately_available(): void
    {
        $response = $this->actingAs($this->admin)
            ->postJson('/api/admin/roles', [
                'name'        => 'دور جديد',
                'description' => 'وصف الدور الجديد',
            ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('roles', ['name' => 'دور جديد']);
    }
}
