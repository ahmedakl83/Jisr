<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ActivityLogMiddleware
{
    /**
     * الأنشطة التي يتم تسجيلها
     */
    protected array $loggableActions = [
        'login', 'logout', 'password_change',
        '2fa_toggle', 'listing_create', 'listing_delete',
    ];

    /**
     * تسجيل نشاط المستخدم
     */
    public function handle(Request $request, Closure $next, string $action = ''): Response
    {
        $response = $next($request);

        // تسجيل النشاط بعد نجاح الطلب
        if ($response->isSuccessful() && $request->user() && $action) {
            \App\Services\ActivityLogService::log($request->user(), $action, $request->ip());
        }

        return $response;
    }
}
