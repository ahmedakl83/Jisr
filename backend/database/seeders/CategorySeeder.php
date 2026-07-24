<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        // تصنيفات السوق
        $listingCategories = [
            ['name' => 'وظائف', 'order' => 1],
            ['name' => 'سيارات', 'order' => 2],
            ['name' => 'أثاث', 'order' => 3],
            ['name' => 'سكن', 'order' => 4],
        ];

        foreach ($listingCategories as $category) {
            Category::create([
                ...$category,
                'type' => 'listing',
                'is_active' => true,
            ]);
        }

        // تصنيفات الدليل
        $placeCategories = [
            ['name' => 'مطاعم', 'order' => 1],
            ['name' => 'صحة', 'order' => 2],
            ['name' => 'تعليم', 'order' => 3],
            ['name' => 'عقارات', 'order' => 4],
            ['name' => 'سياحة', 'order' => 5],
            ['name' => 'حكومي', 'order' => 6],
        ];

        foreach ($placeCategories as $category) {
            Category::create([
                ...$category,
                'type' => 'place',
                'is_active' => true,
            ]);
        }

        $this->command->info('✅ تم إضافة التصنيفات بنجاح!');
    }
}
