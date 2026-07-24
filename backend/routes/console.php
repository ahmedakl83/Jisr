<?php

use App\Jobs\FetchAnadoluNewsRss;
use App\Jobs\PruneActivityLogs;
use Illuminate\Support\Facades\Schedule;

// حذف سجلات النشاط الأقدم من 90 يوماً - يومياً
Schedule::job(new PruneActivityLogs)->daily();

// جلب أخبار وكالة الأناضول (عربي) كل ساعة
Schedule::job(new FetchAnadoluNewsRss)->hourly();
