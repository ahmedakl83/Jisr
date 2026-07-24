<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->api(prepend: [
            \App\Http\Middleware\SecurityHeadersMiddleware::class,
        ]);

        $middleware->alias([
            'admin'         => \App\Http\Middleware\AdminMiddleware::class,
            'verified.user' => \App\Http\Middleware\VerifiedUserMiddleware::class,
            'activity.log'  => \App\Http\Middleware\ActivityLogMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (\Throwable $e, \Illuminate\Http\Request $request) {
            if ($request->expectsJson()) {
                return match (true) {
                    $e instanceof \Illuminate\Validation\ValidationException => response()->json([
                        'message' => 'بيانات غير صحيحة',
                        'errors'  => $e->errors(),
                    ], 422),

                    $e instanceof \Illuminate\Auth\AuthenticationException => response()->json([
                        'message' => 'يجب تسجيل الدخول أولاً',
                    ], 401),

                    $e instanceof \Illuminate\Auth\Access\AuthorizationException => response()->json([
                        'message' => 'ليس لديك صلاحية للقيام بهذا الإجراء',
                    ], 403),

                    $e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException => response()->json([
                        'message' => 'العنصر المطلوب غير موجود',
                    ], 404),

                    $e instanceof \Illuminate\Http\Exceptions\ThrottleRequestsException => response()->json([
                        'message' => 'تجاوزت الحد المسموح من الطلبات. يرجى الانتظار قبل المحاولة مجدداً',
                    ], 429),

                    default => response()->json([
                        'message' => 'حدث خطأ داخلي في الخادم',
                    ], 500),
                };
            }
        });
    })->create();
