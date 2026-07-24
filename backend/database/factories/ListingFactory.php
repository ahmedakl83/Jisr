<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ListingFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'price' => fake()->numberBetween(100, 50000),
            'category' => fake()->randomElement(['سكن', 'وظائف', 'سيارات', 'أثاث']),
            'location' => fake()->randomElement(['إسطنبول', 'أنقرة', 'إزمير', 'بورصة']),
            'status' => 'قيد المراجعة',
            'is_featured' => false,
            'user_id' => User::factory(),
        ];
    }
}
