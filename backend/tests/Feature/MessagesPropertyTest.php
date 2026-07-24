<?php

namespace Tests\Feature;

use App\Models\Message;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * اختبارات خصائص نظام الرسائل
 * تغطي: المتطلب 13.4
 */
class MessagesPropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $sender;
    private User $receiver;

    protected function setUp(): void
    {
        parent::setUp();
        $role = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);

        $this->sender = User::factory()->create([
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        $this->receiver = User::factory()->create([
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 25: الرسائل تُحفظ في قاعدة البيانات (المتطلب 13.4) ─────────

    /** @test */
    public function property_messages_always_persisted_in_database(): void
    {
        $messages = [
            'مرحباً، كيف حالك؟',
            'هل الشقة لا تزال متاحة؟',
            'ما هو السعر النهائي؟',
        ];

        foreach ($messages as $content) {
            $response = $this->actingAs($this->sender)
                ->postJson('/api/messages', [
                    'receiver_id' => $this->receiver->id,
                    'content'     => $content,
                ]);

            $response->assertStatus(201);

            // الخاصية: كل رسالة يجب أن تُحفظ في قاعدة البيانات
            $this->assertDatabaseHas('messages', [
                'sender_id'   => $this->sender->id,
                'receiver_id' => $this->receiver->id,
                'content'     => $content,
            ]);
        }
    }

    /** @test */
    public function property_messages_returned_in_chronological_order(): void
    {
        // إنشاء رسائل بترتيب زمني
        for ($i = 1; $i <= 5; $i++) {
            Message::create([
                'sender_id'   => $this->sender->id,
                'receiver_id' => $this->receiver->id,
                'content'     => "رسالة {$i}",
                'is_read'     => false,
            ]);
        }

        $response = $this->actingAs($this->sender)
            ->getJson("/api/messages/{$this->receiver->id}");

        $response->assertStatus(200);
        $messages = $response->json('data');

        // الخاصية: الرسائل يجب أن تُرتب زمنياً
        for ($i = 0; $i < count($messages) - 1; $i++) {
            $this->assertLessThanOrEqual(
                $messages[$i + 1]['created_at'],
                $messages[$i]['created_at']
            );
        }
    }

    /** @test */
    public function property_new_messages_created_as_unread(): void
    {
        $this->actingAs($this->sender)
            ->postJson('/api/messages', [
                'receiver_id' => $this->receiver->id,
                'content'     => 'رسالة جديدة',
            ]);

        // الخاصية: الرسائل الجديدة يجب أن تُنشأ كغير مقروءة
        $this->assertDatabaseHas('messages', [
            'sender_id'   => $this->sender->id,
            'receiver_id' => $this->receiver->id,
            'is_read'     => false,
        ]);
    }

    /** @test */
    public function property_reading_messages_marks_them_as_read(): void
    {
        // إنشاء رسائل غير مقروءة
        Message::create([
            'sender_id'   => $this->sender->id,
            'receiver_id' => $this->receiver->id,
            'content'     => 'رسالة غير مقروءة',
            'is_read'     => false,
        ]);

        // المستقبل يفتح المحادثة
        $this->actingAs($this->receiver)
            ->getJson("/api/messages/{$this->sender->id}");

        // الخاصية: قراءة الرسائل يجب أن تُعلّمها كمقروءة
        $this->assertDatabaseHas('messages', [
            'sender_id'   => $this->sender->id,
            'receiver_id' => $this->receiver->id,
            'is_read'     => true,
        ]);
    }

    /** @test */
    public function property_cannot_send_message_to_self(): void
    {
        $response = $this->actingAs($this->sender)
            ->postJson('/api/messages', [
                'receiver_id' => $this->sender->id,
                'content'     => 'رسالة لنفسي',
            ]);

        // الخاصية: لا يمكن إرسال رسالة لنفس المستخدم
        $response->assertStatus(422);
    }

    /** @test */
    public function property_chat_requires_authentication(): void
    {
        $response = $this->postJson('/api/messages', [
            'receiver_id' => $this->receiver->id,
            'content'     => 'رسالة',
        ]);

        // الخاصية: الدردشة تتطلب مصادقة
        $response->assertStatus(401);
    }
}
