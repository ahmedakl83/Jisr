<?php

namespace Database\Factories;

use App\Models\Role;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => Hash::make('Test@1234'),
            'role_id' => Role::factory(),
            'is_verified' => false,
            'status' => 'نشط',
            'email_verified_at' => now(),
        ];
    }
}
