<?php

namespace Database\Seeders;

use App\Models\Listing;
use App\Models\Place;
use App\Models\User;
use Illuminate\Database\Seeder;

class MarketplaceAndDirectorySeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();
        
        if ($users->isEmpty()) {
            $this->command->error('لا يوجد مستخدمين! قم بتشغيل UserSeeder أولاً');
            return;
        }

        $this->seedListings($users);
        $this->seedPlaces($users);
        
        $this->command->info('✅ تم إضافة بيانات السوق والدليل بنجاح!');
    }

    private function seedListings($users): void
    {
        // Allowed categories: سكن, وظائف, أثاث, سيارات
        $listings = [
            // وظائف
            ['title' => 'مطلوب مهندس برمجيات - React & Node.js', 'description' => 'شركة تقنية رائدة في إسطنبول تبحث عن مهندس برمجيات متمكن من React و Node.js. راتب مجزي + تأمين صحي + بيئة عمل احترافية.', 'price' => '15000 ليرة', 'city' => 'إسطنبول', 'location' => 'شيشلي', 'district' => 'شيشلي', 'category' => 'وظائف', 'image' => 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800'],
            ['title' => 'وظيفة محاسب - خبرة 3 سنوات', 'description' => 'مكتب محاسبة معتمد يبحث عن محاسب خبرة لا تقل عن 3 سنوات. معرفة بالقوانين التركية ميزة إضافية.', 'price' => '12000 ليرة', 'city' => 'أنقرة', 'location' => 'تشانكايا', 'district' => 'تشانكايا', 'category' => 'وظائف', 'image' => 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800'],
            ['title' => 'مطلوب مدرس لغة عربية', 'description' => 'مدرسة دولية تبحث عن مدرس لغة عربية للمرحلة الابتدائية والإعدادية. دوام كامل.', 'price' => '10000 ليرة', 'city' => 'إزميت', 'location' => 'المركز', 'district' => 'المركز', 'category' => 'وظائف', 'image' => 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800'],
            ['title' => 'فرصة عمل في مطعم - طباخ', 'description' => 'مطعم مصري في إسطنبول يبحث عن طباخ ماهر في الأكلات المصرية والشرقية.', 'price' => '9000 ليرة', 'city' => 'بورصة', 'location' => 'نيلوفر', 'district' => 'نيلوفر', 'category' => 'وظائف', 'image' => 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800'],
            ['title' => 'مطلوب مصمم جرافيك', 'description' => 'وكالة إعلانات تبحث عن مصمم جرافيك محترف. العمل عن بعد متاح.', 'price' => '11000 ليرة', 'city' => 'إزميت', 'location' => 'كاراموسيل', 'district' => 'كاراموسيل', 'category' => 'وظائف', 'image' => 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800'],
            ['title' => 'مطلوب موظف مبيعات', 'description' => 'شركة تجارية كبرى تبحث عن موظف مبيعات نشيط. راتب أساسي + عمولات مجزية.', 'price' => '10000 ليرة + عمولة', 'city' => 'أنطاليا', 'location' => 'كونيالتي', 'district' => 'كونيالتي', 'category' => 'وظائف', 'image' => 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800'],

            // سيارات
            ['title' => 'تويوتا كورولا 2020 - حالة ممتازة', 'description' => 'سيارة تويوتا كورولا موديل 2020، فل أوبشن، ماشية 45 ألف كم فقط. صيانة دورية منتظمة. السعر قابل للتفاوض.', 'price' => '450000 ليرة', 'city' => 'بورصة', 'location' => 'عثمان غازي', 'district' => 'عثمان غازي', 'category' => 'سيارات', 'image' => 'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=800'],
            ['title' => 'رينو ميجان 2018', 'description' => 'رينو ميجان 2018، أوتوماتيك، ماشية 70 ألف كم. حالة جيدة جداً.', 'price' => '320000 ليرة', 'city' => 'أنقرة', 'location' => 'كيزيلاي', 'district' => 'كيزيلاي', 'category' => 'سيارات', 'image' => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800'],
            ['title' => 'فولكس فاجن جولف 2019', 'description' => 'فولكس فاجن جولف 2019، فل أوبشن، حالة الوكالة. ماشية 55 ألف كم.', 'price' => '380000 ليرة', 'city' => 'إزمير', 'location' => 'كارشياكا', 'district' => 'كارشياكا', 'category' => 'سيارات', 'image' => 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800'],
            ['title' => 'هيونداي توسان 2019', 'description' => 'هيونداي توسان 2019، ديزل، أوتوماتيك، لون رمادي. قطعت 60,000 كم. سيارة عائلية بحالة ممتازة.', 'price' => '520000 ليرة', 'city' => 'أنطاليا', 'location' => 'كيبيز', 'district' => 'كيبيز', 'category' => 'سيارات', 'image' => 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800'],
            ['title' => 'مرسيدس C180 2017', 'description' => 'مرسيدس C180 موديل 2017، فل أوبشن، لون أسود، قطعت 80,000 كم. سيارة فاخرة بحالة ممتازة.', 'price' => '650000 ليرة', 'city' => 'إزمير', 'location' => 'بورنوفا', 'district' => 'بورنوفا', 'category' => 'سيارات', 'image' => 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800'],

            // أثاث
            ['title' => 'طقم صالون كامل - حالة ممتازة', 'description' => 'طقم صالون مكون من كنبة 3 مقاعد + 2 كرسي + طاولة وسط. حالة ممتازة، لون بيج.', 'price' => '15000 ليرة', 'city' => 'غازي عنتاب', 'location' => 'شاهين بي', 'district' => 'شاهين بي', 'category' => 'أثاث', 'image' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'],
            ['title' => 'غرفة نوم كاملة', 'description' => 'غرفة نوم تركية فاخرة: سرير + دولاب + تسريحة + 2 كومودينو. خشب طبيعي.', 'price' => '25000 ليرة', 'city' => 'قونيا', 'location' => 'سلجوقلو', 'district' => 'سلجوقلو', 'category' => 'أثاث', 'image' => 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800'],
            ['title' => 'طاولة طعام 6 كراسي', 'description' => 'طاولة طعام خشبية مع 6 كراسي، تصميم عصري، حالة جيدة جداً.', 'price' => '8000 ليرة', 'city' => 'أضنة', 'location' => 'سيحان', 'district' => 'سيحان', 'category' => 'أثاث', 'image' => 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800'],
            ['title' => 'مكتبة خشبية كبيرة', 'description' => 'مكتبة خشبية بتصميم كلاسيكي، 5 أرفف، مناسبة للكتب والديكور. خشب متين وعالي الجودة.', 'price' => '8000 ليرة', 'city' => 'مرسين', 'location' => 'يني شهير', 'district' => 'يني شهير', 'category' => 'أثاث', 'image' => 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800'],
            ['title' => 'مكتب دراسة مع كرسي', 'description' => 'مكتب دراسة عصري مع كرسي مريح، مثالي للطلاب والعمل من المنزل. حالة ممتازة.', 'price' => '4500 ليرة', 'city' => 'إسطنبول', 'location' => 'بيوغلو', 'district' => 'بيوغلو', 'category' => 'أثاث', 'image' => 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800'],

            // سكن
            ['title' => 'شقة للإيجار 2+1', 'description' => 'شقة للإيجار في منطقة باشاك شهير، 2+1، الطابق الثالث، مفروشة بالكامل، قريبة من المترو والخدمات.', 'price' => '8000 ليرة شهرياً', 'city' => 'إسطنبول', 'location' => 'باشاك شهير', 'district' => 'باشاك شهير', 'category' => 'سكن', 'image' => 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
            ['title' => 'غرفة للإيجار للطلاب', 'description' => 'غرفة مفروشة للإيجار في شقة مشتركة، مناسبة للطلاب. قريبة من الجامعات والمواصلات.', 'price' => '3000 ليرة شهرياً', 'city' => 'إسطنبول', 'location' => 'الفاتح', 'district' => 'الفاتح', 'category' => 'سكن', 'image' => 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
            ['title' => 'شقة للبيع 3+1', 'description' => 'شقة للبيع في مجمع سكني راقي، 3+1، مساحة 120 متر، إطلالة بحرية، مع مواقف سيارات وحمام سباحة.', 'price' => '2500000 ليرة', 'city' => 'إسطنبول', 'location' => 'بيليك دوزو', 'district' => 'بيليك دوزو', 'category' => 'سكن', 'image' => 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'],
            ['title' => 'شقة للإيجار 1+1', 'description' => 'شقة صغيرة للإيجار، 1+1، مفروشة، مناسبة للعزاب أو الأزواج الجدد. قريبة من المواصلات.', 'price' => '5500 ليرة شهرياً', 'city' => 'إسطنبول', 'location' => 'كاديكوي', 'district' => 'كاديكوي', 'category' => 'سكن', 'image' => 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
            ['title' => 'فيلا للبيع 5+2', 'description' => 'فيلا فاخرة للبيع في منطقة راقية، 5+2، مساحة 300 متر، حديقة خاصة، موقف سيارات، إطلالة رائعة.', 'price' => '8500000 ليرة', 'city' => 'إسطنبول', 'location' => 'بيليك دوزو', 'district' => 'بيليك دوزو', 'category' => 'سكن', 'image' => 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'],
        ];

        foreach ($listings as $listing) {
            Listing::create([
                ...$listing,
                'user_id' => $users->random()->id,
                'status' => 'نشط',
                'is_featured' => rand(0, 10) > 7, // 30% مميز
            ]);
        }

        $this->command->info('✅ تم إضافة ' . count($listings) . ' إعلان في السوق');
    }


    private function seedPlaces($users): void
    {
        // Allowed categories: حكومي, مطاعم, صحة, تعليم, عقارات, سياحة
        $places = [
            // مطاعم
            ['name' => 'مطعم أم حسن - المطبخ المصري الأصيل', 'description' => 'أشهر مطعم مصري في إسطنبول. نقدم الكشري، الفول، الطعمية، المحشي، والمأكولات المصرية الأصيلة. أسعار مناسبة وطعم البيت.', 'address' => 'شارع الفاتح الرئيسي، بجوار محطة المترو', 'phone' => '+90 212 555 0101', 'category' => 'مطاعم', 'image' => 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'],
            ['name' => 'مطعم الأسكندراني', 'description' => 'مطعم متخصص في المأكولات البحرية والأسماك على الطريقة الإسكندرانية. سمك مشوي، جمبري، كاليماري.', 'address' => 'كاديكوي، شارع البحر', 'phone' => '+90 216 555 0202', 'category' => 'مطاعم', 'image' => 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800'],
            ['name' => 'مطعم الشام', 'description' => 'مطعم سوري يقدم المشاوي، الشاورما، الفتة، والمقبلات الشامية. جلسات عائلية مريحة.', 'address' => 'أفجلار، قرب الميدان', 'phone' => '+90 212 555 0303', 'category' => 'مطاعم', 'image' => 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800'],
            ['name' => 'مطعم بيروت', 'description' => 'مطعم لبناني فاخر يقدم المازة اللبنانية، الكبة، الحمص، التبولة. أجواء راقية وخدمة ممتازة.', 'address' => 'بشكتاش، شارع البحر', 'phone' => '+90 212 555 0404', 'category' => 'مطاعم', 'image' => 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800'],

            // صحة
            ['name' => 'مستشفى أجيبادم تقسيم', 'description' => 'مستشفى خاص متعدد التخصصات. يوجد أطباء يتحدثون العربية. جميع التخصصات متوفرة. قبول التأمين الصحي.', 'address' => 'تقسيم، شارع سراسلفيلر', 'phone' => '+90 212 444 1 444', 'category' => 'صحة', 'image' => 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800'],
            ['name' => 'مستشفى ميديكال بارك باشاك شهير', 'description' => 'مستشفى حديث مجهز بأحدث التقنيات. أقسام: جراحة، باطنة، أطفال، نساء وولادة، عظام.', 'address' => 'باشاك شهير، المدينة الطبية', 'phone' => '+90 444 7 888', 'category' => 'صحة', 'image' => 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800'],
            ['name' => 'عيادة الدكتور أحمد - طب الأسنان', 'description' => 'عيادة أسنان متخصصة. تجميل، تقويم، زراعة، حشوات. طبيب مصري خبرة 15 سنة.', 'address' => 'شيشلي، مجمع نيشانتاشي الطبي', 'phone' => '+90 212 555 0505', 'category' => 'صحة', 'image' => 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800'],
            ['name' => 'مركز الشفاء الطبي', 'description' => 'مركز طبي شامل: عيادات متعددة، مختبر تحاليل، أشعة، صيدلية. أطباء عرب ومترجمون متوفرون.', 'address' => 'الفاتح، شارع فوزي باشا', 'phone' => '+90 212 555 0606', 'category' => 'صحة', 'image' => 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800'],

            // تعليم
            ['name' => 'المدرسة المصرية الدولية', 'description' => 'مدرسة دولية تدرس المنهج المصري والتركي. من الحضانة حتى الثانوية. باصات مدرسية متوفرة.', 'address' => 'باشاك شهير، المجمع التعليمي', 'phone' => '+90 212 555 0707', 'category' => 'تعليم', 'image' => 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800'],
            ['name' => 'أكاديمية اللغة التركية', 'description' => 'معهد متخصص في تعليم اللغة التركية للأجانب. دورات مكثفة ومسائية. شهادات معتمدة.', 'address' => 'الفاتح، قرب الجامعة', 'phone' => '+90 212 555 0808', 'category' => 'تعليم', 'image' => 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800'],
            ['name' => 'مركز التفوق التعليمي', 'description' => 'مركز دروس خصوصية لجميع المواد والمراحل الدراسية. مدرسون أكفاء ونتائج مضمونة.', 'address' => 'إسنيورت، المركز التجاري', 'phone' => '+90 212 555 0909', 'category' => 'تعليم', 'image' => 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800'],

            // عقارات
            ['name' => 'مكتب العقارات الذهبية', 'description' => 'مكتب عقارات متخصص في بيع وإيجار الشقق والمحلات. خدمة باللغة العربية. نساعدك في إجراءات الإقامة العقارية.', 'address' => 'إسنيورت، شارع المحطة', 'phone' => '+90 212 555 1010', 'category' => 'عقارات', 'image' => 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'],
            ['name' => 'شركة الأناضول العقارية', 'description' => 'شركة عقارات كبرى. بيع، إيجار، استثمار عقاري. مشاريع سكنية جاهزة وتحت الإنشاء.', 'address' => 'بيليك دوزو، مركز المدينة', 'phone' => '+90 212 555 1111', 'category' => 'عقارات', 'image' => 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800'],
            ['name' => 'مكتب الثقة العقاري', 'description' => 'مكتب عقارات موثوق. نوفر شقق للإيجار والبيع في جميع مناطق إسطنبول. استشارات عقارية مجانية.', 'address' => 'أفجلار، الشارع الرئيسي', 'phone' => '+90 212 555 1212', 'category' => 'عقارات', 'image' => 'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800'],

            // سياحة
            ['name' => 'وكالة السفر والسياحة', 'description' => 'وكالة سياحية متخصصة في تنظيم الرحلات السياحية داخل تركيا. برامج عائلية وشبابية. أسعار منافسة.', 'address' => 'تقسيم، شارع الاستقلال', 'phone' => '+90 212 555 1313', 'category' => 'سياحة', 'image' => 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'],
            ['name' => 'مكتب الرحلات السياحية', 'description' => 'تنظيم رحلات يومية وأسبوعية إلى أجمل المدن التركية: بورصة، سبانجا، كابادوكيا، أنطاليا.', 'address' => 'الفاتح، ميدان أكسراي', 'phone' => '+90 212 555 1414', 'category' => 'سياحة', 'image' => 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800'],

            // حكومي
            ['name' => 'مكتب الترجمة المعتمدة', 'description' => 'مكتب ترجمة معتمد من النوتر التركي. ترجمة جميع الوثائق الرسمية: جوازات، شهادات، عقود. خدمة سريعة.', 'address' => 'شيشلي، برج الأعمال', 'phone' => '+90 212 555 1515', 'category' => 'حكومي', 'image' => 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800'],
            ['name' => 'مكتب الاستشارات القانونية', 'description' => 'مكتب متخصص في الاستشارات القانونية للأجانب. إقامات، تصاريح عمل، تأسيس شركات، الجنسية التركية.', 'address' => 'بيوغلو، ميدان تقسيم', 'phone' => '+90 212 555 1616', 'category' => 'حكومي', 'image' => 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=800'],
        ];

        foreach ($places as $place) {
            Place::create([
                ...$place,
                'user_id' => $users->random()->id,
                'status' => 'نشط',
                'avg_rating' => rand(35, 50) / 10, // 3.5 - 5.0
                'reviews_count' => rand(5, 50),
            ]);
        }

        $this->command->info('✅ تم إضافة ' . count($places) . ' مكان في الدليل');
    }
}
