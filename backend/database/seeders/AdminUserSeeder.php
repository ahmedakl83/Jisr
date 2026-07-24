<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = DB::table('roles')->where('name', 'مدير النظام')->first();

        DB::table('users')->updateOrInsert(
            ['email' => 'ahmedakl.classic@gmail.com'],
            [
                'name'        => 'Ahmed Akl',
                'username'    => 'ahmedakl',
                'email'       => 'ahmedakl.classic@gmail.com',
                'password'    => Hash::make('Mariam2003@@##'),
                'role_id'     => $adminRole?->id,
                'status'      => 'نشط',
                'is_verified' => true,
                'email_verified_at' => now(),
                'created_at'  => now(),
                'updated_at'  => now(),
            ]
        );
    }
}
