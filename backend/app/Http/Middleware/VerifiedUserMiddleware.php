<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifiedUserMiddleware
{
    /**
     * التحقق من أن المستخدم موثق الهوية
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user() || !$request->user()->is_verified) {
            return response()->json([
                'message' => 'يجب توثيق هويتك أولاً للقيام بهذا الإجراء',
            ], 403);
        }

        return $next($request);
    }
}
