<?php

namespace Tests\Feature;

use App\Models\Listing;
use App\Models\Place;
use App\Models\PlaceReview;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * اختبارات خصائص سوق الإعلانات ودليل الأماكن
 * تغطي: المتطلبات 10.1، 10.3، 10.9، 11.4، 11.5
 */
class MarketplacePropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $verifiedUser;
    private User $anotherUser;

    protected function setUp(): void
    {
        parent::setUp();
        $adminRole = Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);
        $userRole  = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);

        $this->admin = User::factory()->create([
            'role_id'     => $adminRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        $this->verifiedUser = User::factory()->create([
            'role_id'     => $userRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);

        $this->anotherUser = User::factory()->create([
            'role_id'     => $userRole->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 19: الإعلانات الجديدة تُنشأ بحالة "قيد المراجعة" (المتطلب 10.1) ─

    /** @test */
    public function property_new_listings_always_created_as_pending(): void
    {
        $listingsData = [
            ['title' => 'شقة للإيجار', 'description' => 'شقة جميلة', 'price' => 5000, 'category' => 'سكن', 'location' => 'إسطنبول'],
            ['title' => 'وظيفة مطلوب', 'description' => 'مطلوب مبرمج', 'price' => 8000, 'category' => 'وظائف', 'location' => 'أنقرة'],
            ['title' => 'سيارة للبيع', 'description' => 'سيارة بحالة ممتازة', 'price' => 50000, 'category' => 'سيارات', 'location' => 'إزمير'],
        ];

        foreach ($listingsData as $data) {
            $response = $this->actingAs($this->verifiedUser)
                ->postJson('/api/listings', $data);

            $response->assertStatus(201);

            // الخاصية: كل إعلان جديد يجب أن يُنشأ بحالة "قيد المراجعة"
            $this->assertDatabaseHas('listings', [
                'title'  => $data['title'],
                'status' => 'قيد المراجعة',
            ]);
        }
    }

    // ─── الخاصية 20: قائمة الإعلانات العامة تحتوي فقط على الإعلانات النشطة (المتطلب 10.3) ─

    /** @test */
    public function property_public_listing_index_only_shows_active(): void
    {
        // إنشاء إعلانات بحالات مختلفة
        Listing::factory()->create(['status' => 'نشط', 'user_id' => $this->verifiedUser->id]);
        Listing::factory()->create(['status' => 'نشط', 'user_id' => $this->verifiedUser->id]);
        Listing::factory()->create(['status' => 'قيد المراجعة', 'user_id' => $this->verifiedUser->id]);
        Listing::factory()->create(['status' => 'مرفوض', 'user_id' => $this->verifiedUser->id]);
        Listing::factory()->create(['status' => 'محذوف', 'user_id' => $this->verifiedUser->id]);

        $response = $this->getJson('/api/listings');

        $response->assertStatus(200);
        $listings = $response->json('data');

        // الخاصية: يجب أن تظهر فقط الإعلانات النشطة
        $this->assertCount(2, $listings);
        foreach ($listings as $listing) {
            $this->assertEquals('نشط', $listing['status']);
        }
    }

    /** @test */
    public function property_featured_listings_appear_first(): void
    {
        Listing::factory()->create(['status' => 'نشط', 'is_featured' => false, 'user_id' => $this->verifiedUser->id, 'title' => 'عادي']);
        Listing::factory()->create(['status' => 'نشط', 'is_featured' => true, 'user_id' => $this->verifiedUser->id, 'title' => 'مميز']);

        $response = $this->getJson('/api/listings');

        $response->assertStatus(200);
        $listings = $response->json('data');

        // الخاصية: الإعلانات المميزة يجب أن تظهر أولاً
        $this->assertEquals('مميز', $listings[0]['title']);
    }

    // ─── الخاصية 22: منع حذف إعلانات الآخرين (المتطلب 10.9) ────────────────

    /** @test */
    public function property_cannot_delete_others_listing(): void
    {
        $listing = Listing::factory()->create([
            'status'  => 'نشط',
            'user_id' => $this->anotherUser->id,
        ]);

        $response = $this->actingAs($this->verifiedUser)
            ->deleteJson("/api/listings/{$listing->id}");

        // الخاصية: يجب رفض حذف إعلان لا يملكه المستخدم
        $response->assertStatus(403);
        $this->assertDatabaseHas('listings', ['id' => $listing->id]);
    }

    /** @test */
    public function property_owner_can_delete_own_listing(): void
    {
        $listing = Listing::factory()->create([
            'status'  => 'نشط',
            'user_id' => $this->verifiedUser->id,
        ]);

        $response = $this->actingAs($this->verifiedUser)
            ->deleteJson("/api/listings/{$listing->id}");

        // الخاصية: المالك يجب أن يتمكن من حذف إعلانه
        $response->assertStatus(200);
        $this->assertDatabaseMissing('listings', ['id' => $listing->id]);
    }

    // ─── الخاصية 23: التقييم المتوسط يُحسب بشكل صحيح (المتطلب 11.4) ─────────

    /** @test */
    public function property_average_rating_calculated_correctly(): void
    {
        $place = Place::create([
            'name'        => 'مطعم تجريبي',
            'description' => 'وصف',
            'category'    => 'مطاعم',
            'address'     => 'إسطنبول',
            'status'      => 'نشط',
            'user_id'     => $this->verifiedUser->id,
        ]);

        $ratings = [5, 3, 4, 2, 5]; // متوسط = 3.8
        $users = [];

        $userRole = Role::where('name', 'مستخدم')->first();
        for ($i = 0; $i < count($ratings); $i++) {
            $users[] = User::factory()->create(['role_id' => $userRole->id, 'is_verified' => true]);
        }

        foreach ($ratings as $index => $rating) {
            $this->actingAs($users[$index])
                ->postJson("/api/places/{$place->id}/reviews", [
                    'rating'  => $rating,
                    'comment' => 'تعليق',
                ]);
        }

        $place->refresh();

        // الخاصية: المتوسط يجب أن يُحسب بدقة
        $expectedAvg = round(array_sum($ratings) / count($ratings), 2);
        $this->assertEquals($expectedAvg, $place->avg_rating);
    }

    // ─── الخاصية 24: منع التقييم المكرر (المتطلب 11.5) ─────────────────────

    /** @test */
    public function property_duplicate_review_always_rejected(): void
    {
        $place = Place::create([
            'name'        => 'مكان تجريبي',
            'description' => 'وصف',
            'category'    => 'مطاعم',
            'address'     => 'إسطنبول',
            'status'      => 'نشط',
            'user_id'     => $this->verifiedUser->id,
        ]);

        // التقييم الأول - يجب أن ينجح
        $this->actingAs($this->anotherUser)
            ->postJson("/api/places/{$place->id}/reviews", [
                'rating'  => 4,
                'comment' => 'جيد',
            ])
            ->assertStatus(201);

        // التقييم الثاني من نفس المستخدم - يجب أن يُرفض
        $response = $this->actingAs($this->anotherUser)
            ->postJson("/api/places/{$place->id}/reviews", [
                'rating'  => 5,
                'comment' => 'ممتاز',
            ]);

        // الخاصية: التقييم المكرر يجب أن يُرفض دائماً
        $response->assertStatus(422);

        // الخاصية: يجب أن يبقى تقييم واحد فقط
        $this->assertDatabaseCount('place_reviews', 1);
    }

    /** @test */
    public function property_different_users_can_review_same_place(): void
    {
        $place = Place::create([
            'name'        => 'مكان مشترك',
            'description' => 'وصف',
            'category'    => 'مطاعم',
            'address'     => 'إسطنبول',
            'status'      => 'نشط',
            'user_id'     => $this->verifiedUser->id,
        ]);

        // مستخدمان مختلفان يقيّمان نفس المكان
        $this->actingAs($this->verifiedUser)
            ->postJson("/api/places/{$place->id}/reviews", ['rating' => 4, 'comment' => 'جيد'])
            ->assertStatus(201);

        $this->actingAs($this->anotherUser)
            ->postJson("/api/places/{$place->id}/reviews", ['rating' => 5, 'comment' => 'ممتاز'])
            ->assertStatus(201);

        // الخاصية: مستخدمون مختلفون يمكنهم تقييم نفس المكان
        $this->assertDatabaseCount('place_reviews', 2);
    }
}
