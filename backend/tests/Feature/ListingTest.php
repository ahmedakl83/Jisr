<?php

namespace Tests\Feature;

use App\Models\Listing;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ListingTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $verifiedUser;

    protected function setUp(): void
    {
        parent::setUp();
        $adminRole = Role::create(['name' => 'مدير النظام', 'description' => 'مدير']);
        $userRole = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم']);

        $this->admin = User::factory()->create(['role_id' => $adminRole->id, 'is_verified' => true]);
        $this->verifiedUser = User::factory()->create(['role_id' => $userRole->id, 'is_verified' => true]);
    }

    /** @test */
    public function test_new_listing_created_with_pending_status(): void
    {
        $response = $this->actingAs($this->verifiedUser)
            ->postJson('/api/listings', [
                'title' => 'شقة للإيجار في إسطنبول',
                'description' => 'شقة جميلة في وسط المدينة',
                'price' => 5000,
                'category' => 'سكن',
                'location' => 'إسطنبول',
            ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('listings', [
            'title' => 'شقة للإيجار في إسطنبول',
            'status' => 'قيد المراجعة',
        ]);
    }

    /** @test */
    public function test_public_listings_only_shows_active(): void
    {
        Listing::factory()->create(['status' => 'نشط', 'user_id' => $this->verifiedUser->id]);
        Listing::factory()->create(['status' => 'قيد المراجعة', 'user_id' => $this->verifiedUser->id]);
        Listing::factory()->create(['status' => 'مرفوض', 'user_id' => $this->verifiedUser->id]);

        $response = $this->getJson('/api/listings');

        $response->assertStatus(200);
        $data = $response->json('data');
        $this->assertCount(1, $data);
        $this->assertEquals('نشط', $data[0]['status']);
    }

    /** @test */
    public function test_cannot_delete_others_listing(): void
    {
        $otherUser = User::factory()->create([
            'role_id' => Role::where('name', 'مستخدم')->first()->id,
            'is_verified' => true,
        ]);
        $listing = Listing::factory()->create([
            'status' => 'نشط',
            'user_id' => $otherUser->id,
        ]);

        $response = $this->actingAs($this->verifiedUser)
            ->deleteJson("/api/listings/{$listing->id}");

        $response->assertStatus(403);
        $this->assertDatabaseHas('listings', ['id' => $listing->id]);
    }

    /** @test */
    public function test_admin_can_approve_listing(): void
    {
        $listing = Listing::factory()->create([
            'status' => 'قيد المراجعة',
            'user_id' => $this->verifiedUser->id,
        ]);

        $response = $this->actingAs($this->admin)
            ->postJson("/api/admin/listings/{$listing->id}/approve");

        $response->assertStatus(200);
        $this->assertDatabaseHas('listings', ['id' => $listing->id, 'status' => 'نشط']);
    }
}
