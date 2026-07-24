<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$admin = App\Models\User::first();
$items = [
    ['title' => 'تسهيلات جديدة في استخراج الإقامة العقارية للمصريين', 'category' => 'قانوني'],
    ['title' => 'تجمع الجالية المصرية السنوي في حديقة أميرجان', 'category' => 'فعاليات'],
    ['title' => 'ارتفاع أسعار الإيجارات في إسطنبول خلال 2026', 'category' => 'عام'],
    ['title' => 'فرص عمل جديدة للمصريين في قطاع التقنية بتركيا', 'category' => 'عام'],
];

foreach ($items as $i => $item) {
    App\Models\News::create([
        'title' => $item['title'],
        'description' => 'تفاصيل إضافية حول هذا الموضوع المهم للجالية المصرية في تركيا.',
        'category' => $item['category'],
        'status' => 'منشور',
    ]);
}
echo "تم إضافة " . count($items) . " أخبار بنجاح\n";
