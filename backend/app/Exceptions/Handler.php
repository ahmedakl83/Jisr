<?php

namespace App\Exceptions;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\ThrottleRequestsException;
use Throwable;

class Handler extends ExceptionHandler
{
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }

    public function render($request, Throwable $e): JsonResponse|\Symfony\Component\HttpFoundation\Response
    {
        if ($request->expectsJson()) {
            return match (true) {
                $e instanceof ValidationException => response()->json([
                    'message' => 'بيانات غير صحيحة',
                    'errors'  => $e->errors(),
                ], 422),

                $e instanceof AuthenticationException => response()->json([
                    'message' => 'يجب تسجيل الدخول أولاً',
                ], 401),

                $e instanceof AuthorizationException => response()->json([
                    'message' => 'ليس لديك صلاحية للقيام بهذا الإجراء',
                ], 403),

                $e instanceof ModelNotFoundException => response()->json([
                    'message' => 'العنصر المطلوب غير موجود',
                ], 404),

                $e instanceof ThrottleRequestsException => response()->json([
                    'message' => 'تجاوزت الحد المسموح من الطلبات. يرجى الانتظار قبل المحاولة مجدداً',
                ], 429),

                default => response()->json([
                    'message' => 'حدث خطأ داخلي في الخادم',
                ], 500),
            };
        }

        return parent::render($request, $e);
    }
}
