<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use App\Models\Verification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام توثيق الهوية
 * تغطي: المتطلبات 7.1، 7.3، 9.8
 */
class VerificationPropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');

        $adminRole = Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        $userRole  = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);

        $this->admin = User::factory()->create([
            'role_id'     => $adminRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        $this->regularUser = User::factory()->create([
            'role_id'     => $userRole->id,
            'is_verified' => false,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 14: طلبات التوثيق تُنشأ بحالة "معلق" (المتطلب 7.1) ─────────

    /** @test */
    public function property_verification_requests_always_created_as_pending(): void
    {
        $role = Role::where('name', 'مستخدم')->first();

        // اختبار مع مستخدمين متعددين
        for ($i = 0; $i < 3; $i++) {
            $user = User::factory()->create([
                'role_id'     => $role->id,
                'is_verified' => false,
                'status'      => 'نشط',
            ]);

            $document = UploadedFile::fake()->create("id_{$i}.jpg", 100, 'image/jpeg');

            $response = $this->actingAs($user)
                ->postJson('/api/verifications', [
                    'document' => $document,
                    'type'     => 'هوية_وطنية',
                ]);

            $response->assertStatus(201);

            // الخاصية: الطلب يجب أن يُنشأ بحالة "معلق" دائماً
            $this->assertDatabaseHas('verifications', [
                'user_id' => $user->id,
                'status'  => 'معلق',
            ]);
        }
    }

    /** @test */
    public function property_only_one_active_verification_per_user(): void
    {
        $document = UploadedFile::fake()->create('id.jpg', 100, 'image/jpeg');

        // الطلب الأول
        $this->actingAs($this->regularUser)
            ->postJson('/api/verifications', [
                'document' => $document,
                'type'     => 'هوية_وطنية',
            ])
            ->assertStatus(201);

        // الطلب الثاني - يجب أن يُرفض
        $document2 = UploadedFile::fake()->create('id2.jpg', 100, 'image/jpeg');
        $response = $this->actingAs($this->regularUser)
            ->postJson('/api/verifications', [
                'document' => $document2,
                'type'     => 'جواز_سفر',
            ]);

        // الخاصية: لا يمكن تقديم أكثر من طلب نشط واحد
        $response->assertStatus(422);
    }

    // ─── الخاصية 16: قبول التوثيق يُحدّث المستخدم ذرياً (المتطلب 7.3) ────────

    /** @test */
    public function property_approval_atomically_updates_user_and_verification(): void
    {
        $document = UploadedFile::fake()->create('id.jpg', 100, 'image/jpeg');

        // إنشاء طلب توثيق
        $this->actingAs($this->regularUser)
            ->postJson('/api/verifications', [
                'document' => $document,
                'type'     => 'هوية_وطنية',
            ]);

        $verification = Verification::where('user_id', $this->regularUser->id)->first();

        $this->assertFalse($this->regularUser->is_verified);
        $this->assertEquals('معلق', $verification->status);

        // قبول الطلب
        $response = $this->actingAs($this->admin)
            ->putJson("/api/admin/verifications/{$verification->id}", [
                'action' => 'approve',
            ]);

        $response->assertStatus(200);

        // الخاصية: يجب تحديث المستخدم والطلب معاً (ذرياً)
        $this->regularUser->refresh();
        $verification->refresh();

        $this->assertTrue($this->regularUser->is_verified);
        $this->assertEquals('مقبول', $verification->status);
    }

    /** @test */
    public function property_rejection_sends_reason_to_user(): void
    {
        $document = UploadedFile::fake()->create('id.jpg', 100, 'image/jpeg');

        $this->actingAs($this->regularUser)
            ->postJson('/api/verifications', [
                'document' => $document,
                'type'     => 'هوية_وطنية',
            ]);

        $verification = Verification::where('user_id', $this->regularUser->id)->first();

        $response = $this->actingAs($this->admin)
            ->putJson("/api/admin/verifications/{$verification->id}", [
                'action' => 'reject',
                'reason' => 'الوثيقة غير واضحة',
            ]);

        $response->assertStatus(200);

        // الخاصية: يجب حفظ سبب الرفض
        $verification->refresh();
        $this->assertEquals('مرفوض', $verification->status);
        $this->assertEquals('الوثيقة غير واضحة', $verification->rejection_reason);
    }

    // ─── الخاصية 18: حماية الموارد من الوصول غير المصرح (المتطلب 9.8) ────────

    /** @test */
    public function property_users_cannot_access_others_verifications(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $otherUser = User::factory()->create(['role_id' => $role->id]);

        // إنشاء طلب توثيق للمستخدم الآخر
        Verification::create([
            'user_id'      => $otherUser->id,
            'type'         => 'هوية_وطنية',
            'document_url' => 'documents/test.jpg',
            'status'       => 'معلق',
        ]);

        // محاولة الوصول لقائمة التوثيق - يجب أن تعيد فقط طلبات المستخدم الحالي
        $response = $this->actingAs($this->regularUser)
            ->getJson('/api/verifications');

        $response->assertStatus(200);

        // الخاصية: يجب أن يرى المستخدم فقط طلباته الخاصة
        $verifications = $response->json('verifications');
        foreach ($verifications as $v) {
            $this->assertEquals($this->regularUser->id, $v['user_id']);
        }
    }

    /** @test */
    public function property_oversized_document_rejected(): void
    {
        // ملف أكبر من 5MB
        $largeFile = UploadedFile::fake()->create('large.jpg', 6000, 'image/jpeg');

        $response = $this->actingAs($this->regularUser)
            ->postJson('/api/verifications', [
                'document' => $largeFile,
                'type'     => 'هوية_وطنية',
            ]);

        // الخاصية: الملفات الكبيرة يجب أن تُرفض
        $response->assertStatus(422);
    }
}
