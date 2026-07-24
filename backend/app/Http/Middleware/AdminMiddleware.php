<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    /**
     * التحقق من أن المستخدم هو مدير النظام
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user() || !$request->user()->isAdmin()) {
            return response()->json([
                'message' => 'ليس لديك صلاحية للقيام بهذا الإجراء',
            ], 403);
        }

        return $next($request);
    }
}
