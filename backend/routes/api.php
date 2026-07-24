<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\OtpController;
use App\Http\Controllers\Api\Auth\TwoFactorController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ListingController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\NewsController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PlaceController;
use App\Http\Controllers\Api\ServiceRequestController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - منصة جسر
|--------------------------------------------------------------------------
*/

Route::get('/health', fn() => response()->json(['status' => 'ok', 'message' => 'منصة جسر تعمل بنجاح']));

// ─── المصادقة (Rate Limit: 10/min) ────────────────────────────────────────
Route::middleware('throttle:auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/otp/verify', [OtpController::class, 'verify']);
    Route::post('/otp/resend', [OtpController::class, 'resend']);
    Route::post('/2fa/challenge', [TwoFactorController::class, 'challenge']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:password-reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// ─── Routes العامة (بدون مصادقة) ──────────────────────────────────────────
Route::middleware('throttle:api')->group(function () {
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/listings', [ListingController::class, 'index']);
    Route::get('/listings/{listing}', [ListingController::class, 'show']);
    Route::get('/places', [PlaceController::class, 'index']);
    Route::get('/places/{place}', [PlaceController::class, 'show']);
    Route::get('/news', [NewsController::class, 'index']);
    Route::get('/news/{news}', [NewsController::class, 'show']);
});

// ─── Routes المصادقة المطلوبة ──────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {

    // المصادقة
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // 2FA
    Route::post('/2fa/setup', [TwoFactorController::class, 'setup']);
    Route::post('/2fa/confirm', [TwoFactorController::class, 'confirm']);
    Route::post('/2fa/disable', [TwoFactorController::class, 'disable']);

    // رفع الملفات
    Route::post('/upload', [UploadController::class, 'upload']);

    // الإعلانات
    Route::post('/listings', [ListingController::class, 'store'])->middleware('verified.user');
    Route::put('/listings/{listing}', [ListingController::class, 'update']);
    Route::delete('/listings/{listing}', [ListingController::class, 'destroy']);

    // الأماكن
    Route::post('/places', [PlaceController::class, 'store'])->middleware('verified.user');
    Route::post('/places/{place}/reviews', [PlaceController::class, 'storeReview']);

    // الإشعارات
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    // الرسائل
    Route::get('/messages/conversations', [MessageController::class, 'conversations']);
    Route::get('/messages/{userId}', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store']);

    // التوثيق
    Route::get('/verifications', [VerificationController::class, 'index']);
    Route::post('/verifications', [VerificationController::class, 'store']);

    // طلبات الخدمات
    Route::get('/service-requests', [ServiceRequestController::class, 'index']);
    Route::post('/service-requests', [ServiceRequestController::class, 'store'])->middleware('verified.user');
});

// ─── Routes الإدارة ────────────────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'admin', 'throttle:api'])->prefix('admin')->group(function () {

    // الإحصائيات
    Route::get('/stats', [Admin\StatsController::class, 'index']);
    Route::get('/stats/growth', [Admin\StatsController::class, 'growth']);

    // المستخدمون
    Route::get('/users', [Admin\UserController::class, 'index']);
    Route::post('/users', [Admin\UserController::class, 'store']);
    Route::get('/users/{user}', [Admin\UserController::class, 'show']);
    Route::put('/users/{user}', [Admin\UserController::class, 'update']);
    Route::post('/users/{user}/ban', [Admin\UserController::class, 'ban']);
    Route::post('/users/{user}/suspend', [Admin\UserController::class, 'suspend']);
    Route::post('/users/{user}/reset-password', [Admin\UserController::class, 'resetPassword']);
    Route::post('/users/{user}/notify-verification', [Admin\UserController::class, 'notifyVerification']);
    Route::delete('/users/{user}', [Admin\UserController::class, 'destroy']);

    // الأدوار
    Route::get('/roles', [Admin\RoleController::class, 'index']);
    Route::post('/roles', [Admin\RoleController::class, 'store']);
    Route::put('/roles/{role}', [Admin\RoleController::class, 'update']);
    Route::delete('/roles/{role}', [Admin\RoleController::class, 'destroy']);

    // التوثيق
    Route::get('/verifications', [Admin\VerificationController::class, 'index']);
    Route::put('/verifications/{verification}', [Admin\VerificationController::class, 'update']);

    // الإعلانات
    Route::get('/listings', [Admin\ListingController::class, 'index']);
    Route::post('/listings/{listing}/approve', [Admin\ListingController::class, 'approve']);
    Route::post('/listings/{listing}/reject', [Admin\ListingController::class, 'reject']);
    Route::post('/listings/{listing}/feature', [Admin\ListingController::class, 'feature']);
    Route::put('/listings/{listing}/status', [Admin\ListingController::class, 'updateStatus']);
    Route::delete('/listings/{listing}', [Admin\ListingController::class, 'destroy']);

    // الأخبار
    Route::get('/news', [Admin\NewsController::class, 'index']);
    Route::post('/news', [Admin\NewsController::class, 'store']);
    Route::put('/news/{news}', [Admin\NewsController::class, 'update']);
    Route::delete('/news/{news}', [Admin\NewsController::class, 'destroy']);

    // طلبات الخدمات
    Route::get('/service-requests', [Admin\ServiceRequestController::class, 'index']);
    Route::put('/service-requests/{serviceRequest}', [Admin\ServiceRequestController::class, 'update']);

    // التصنيفات
    Route::get('/categories', [Admin\CategoryController::class, 'index']);
    Route::post('/categories', [Admin\CategoryController::class, 'store']);
    Route::put('/categories/{category}', [Admin\CategoryController::class, 'update']);
    Route::delete('/categories/{category}', [Admin\CategoryController::class, 'destroy']);

    // الأماكن
    Route::get('/places', [Admin\PlaceController::class, 'index']);
    Route::post('/places', [Admin\PlaceController::class, 'store']);
    Route::put('/places/{place}', [Admin\PlaceController::class, 'update']);
    Route::delete('/places/{place}', [Admin\PlaceController::class, 'destroy']);

    // سجلات المحادثات
    Route::get('/chat-logs', [Admin\ChatLogController::class, 'index']);
    Route::get('/chat-logs/{listingId}/{userId1}/{userId2}', [Admin\ChatLogController::class, 'show']);
});
