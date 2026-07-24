<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $this->configureRateLimiting();
    }

    protected function configureRateLimiting(): void
    {
        // 60 طلب/دقيقة للـ API العامة
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        // 10 طلبات/دقيقة لـ endpoints المصادقة
        RateLimiter::for('auth', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });

        // طلب واحد كل 5 دقائق لإعادة تعيين كلمة المرور
        RateLimiter::for('password-reset', function (Request $request) {
            return Limit::perMinutes(5, 1)->by($request->ip());
        });
    }
}
