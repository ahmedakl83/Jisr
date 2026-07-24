<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'طالب',        'icon' => 'GraduationCap', 'color' => 'text-blue-500'],
            ['name' => 'مستثمر',      'icon' => 'Briefcase',     'color' => 'text-emerald-500'],
            ['name' => 'سائح',        'icon' => 'Compass',       'color' => 'text-amber-500'],
            ['name' => 'مكتب عقار',   'icon' => 'Building2',     'color' => 'text-purple-500'],
            ['name' => 'مترجم',       'icon' => 'Languages',     'color' => 'text-indigo-500'],
            ['name' => 'مقيم',        'icon' => 'Users',         'color' => 'text-orange-500'],
            ['name' => 'مدير النظام', 'icon' => 'ShieldCheck',   'color' => 'text-rose-500'],
        ];

        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(
                ['name' => $role['name']],
                array_merge($role, [
                    'created_at' => now(),
                    'updated_at' => now(),
                ])
            );
        }
    }
}
