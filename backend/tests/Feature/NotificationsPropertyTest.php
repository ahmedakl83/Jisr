<?php

namespace Tests\Feature;

use App\Models\Notification;
use App\Models\Role;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام الإشعارات
 * تغطي: المتطلبات 14.1، 14.4
 */
class NotificationsPropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private NotificationService $notificationService;

    protected function setUp(): void
    {
        parent::setUp();
        $role = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);

        $this->user = User::factory()->create([
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        $this->notificationService = app(NotificationService::class);
    }

    // ─── الخاصية 26: الأحداث تُنشئ إشعارات (المتطلب 14.1) ──────────────────

    /** @test */
    public function property_events_create_notifications_in_database(): void
    {
        $notificationTypes = [
            ['type' => 'listing_approved', 'title' => 'تم قبول إعلانك', 'body' => 'تم قبول إعلانك بنجاح'],
            ['type' => 'verification_rejected', 'title' => 'تم رفض التوثيق', 'body' => 'تم رفض طلب التوثيق'],
            ['type' => 'new_message', 'title' => 'رسالة جديدة', 'body' => 'لديك رسالة جديدة'],
        ];

        foreach ($notificationTypes as $notifData) {
            $this->notificationService->create(
                $this->user,
                $notifData['type'],
                $notifData['title'],
                $notifData['body']
            );

            // الخاصية: كل حدث يجب أن يُنشئ إشعاراً في قاعدة البيانات
            $this->assertDatabaseHas('notifications', [
                'user_id' => $this->user->id,
                'type'    => $notifData['type'],
                'is_read' => false,
            ]);
        }
    }

    /** @test */
    public function property_notifications_returned_newest_first(): void
    {
        // إنشاء إشعارات بترتيب زمني
        for ($i = 1; $i <= 5; $i++) {
            $this->notificationService->create(
                $this->user,
                'test_type',
                "إشعار {$i}",
                "محتوى الإشعار {$i}"
            );
        }

        $response = $this->actingAs($this->user)->getJson('/api/notifications');

        $response->assertStatus(200);
        $notifications = $response->json('notifications.data');

        // الخاصية: الإشعارات يجب أن تُرتب من الأحدث للأقدم
        for ($i = 0; $i < count($notifications) - 1; $i++) {
            $this->assertGreaterThanOrEqual(
                $notifications[$i + 1]['created_at'],
                $notifications[$i]['created_at']
            );
        }
    }

    /** @test */
    public function property_new_notifications_created_as_unread(): void
    {
        $this->notificationService->create(
            $this->user,
            'test_type',
            'إشعار جديد',
            'محتوى الإشعار'
        );

        // الخاصية: الإشعارات الجديدة يجب أن تُنشأ كغير مقروءة
        $this->assertDatabaseHas('notifications', [
            'user_id' => $this->user->id,
            'is_read' => false,
        ]);
    }

    // ─── الخاصية 27: تعليم الكل كمقروء يُصفّر الإشعارات غير المقروءة (المتطلب 14.4) ─

    /** @test */
    public function property_mark_all_read_zeroes_unread_count(): void
    {
        // إنشاء عدة إشعارات غير مقروءة
        for ($i = 0; $i < 5; $i++) {
            $this->notificationService->create(
                $this->user,
                'test_type',
                "إشعار {$i}",
                "محتوى {$i}"
            );
        }

        // التحقق من وجود إشعارات غير مقروءة
        $unreadBefore = Notification::where('user_id', $this->user->id)
            ->where('is_read', false)
            ->count();
        $this->assertEquals(5, $unreadBefore);

        // تعليم الكل كمقروء
        $response = $this->actingAs($this->user)
            ->putJson('/api/notifications/read-all');

        $response->assertStatus(200);

        // الخاصية: يجب أن تكون جميع الإشعارات مقروءة
        $unreadAfter = Notification::where('user_id', $this->user->id)
            ->where('is_read', false)
            ->count();
        $this->assertEquals(0, $unreadAfter);
    }

    /** @test */
    public function property_mark_all_read_only_affects_current_user(): void
    {
        $role = Role::where('name', 'مستخدم')->first();
        $otherUser = User::factory()->create(['role_id' => $role->id]);

        // إشعارات للمستخدم الحالي
        $this->notificationService->create($this->user, 'type', 'عنوان', 'محتوى');

        // إشعارات للمستخدم الآخر
        $this->notificationService->create($otherUser, 'type', 'عنوان', 'محتوى');

        // تعليم الكل كمقروء للمستخدم الحالي
        $this->actingAs($this->user)->putJson('/api/notifications/read-all');

        // الخاصية: إشعارات المستخدم الآخر يجب أن تبقى غير مقروءة
        $otherUnread = Notification::where('user_id', $otherUser->id)
            ->where('is_read', false)
            ->count();
        $this->assertEquals(1, $otherUnread);
    }

    /** @test */
    public function property_mark_single_notification_as_read(): void
    {
        $notification = $this->notificationService->create(
            $this->user,
            'test_type',
            'إشعار',
            'محتوى'
        );

        $this->assertFalse($notification->is_read);

        $response = $this->actingAs($this->user)
            ->putJson("/api/notifications/{$notification->id}/read");

        $response->assertStatus(200);

        $notification->refresh();
        $this->assertTrue($notification->is_read);
    }
}
