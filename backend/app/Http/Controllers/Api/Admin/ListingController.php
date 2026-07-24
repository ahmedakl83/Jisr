<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Services\ActivityLogService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function __construct(private NotificationService $notificationService) {}

    public function index(Request $request): JsonResponse
    {
        $listings = Listing::with('user:id,name,email')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->latest()
            ->paginate(20);

        return response()->json($listings);
    }

    public function approve(Listing $listing): JsonResponse
    {
        $listing->update(['status' => 'نشط']);

        $this->notificationService->create(
            $listing->user,
            'listing_approved',
            'تم قبول إعلانك',
            "تم قبول إعلانك \"{$listing->title}\" وهو الآن متاح للعرض"
        );

        return response()->json(['message' => 'تم قبول الإعلان']);
    }

    public function reject(Request $request, Listing $listing): JsonResponse
    {
        $data = $request->validate(['reason' => 'required|string|max:500']);

        $listing->update(['status' => 'مرفوض']);

        $this->notificationService->create(
            $listing->user,
            'listing_rejected',
            'تم رفض إعلانك',
            "تم رفض إعلانك \"{$listing->title}\": " . $data['reason']
        );

        return response()->json(['message' => 'تم رفض الإعلان']);
    }

    public function feature(Listing $listing): JsonResponse
    {
        $listing->update(['is_featured' => !$listing->is_featured]);

        $status = $listing->is_featured ? 'مميز' : 'عادي';

        return response()->json(['message' => "تم تغيير حالة الإعلان إلى {$status}"]);
    }

    public function updateStatus(Request $request, Listing $listing): JsonResponse
    {
        $data = $request->validate([
            'status' => 'required|in:نشط,مرفوض,قيد المراجعة',
            'reason' => 'nullable|string|max:500',
        ]);

        $listing->update(['status' => $data['status']]);

        if ($data['status'] === 'نشط') {
            $this->notificationService->create(
                $listing->user,
                'listing_approved',
                'تم قبول إعلانك',
                "تم قبول إعلانك \"{$listing->title}\" وهو الآن متاح للعرض"
            );
        } elseif ($data['status'] === 'مرفوض') {
            $reason = $data['reason'] ?? '';
            $this->notificationService->create(
                $listing->user,
                'listing_rejected',
                'تم رفض إعلانك',
                "تم رفض إعلانك \"{$listing->title}\"" . ($reason ? ": {$reason}" : '')
            );
        }

        return response()->json(['message' => 'تم تحديث حالة الإعلان']);
    }

    public function destroy(Request $request, Listing $listing): JsonResponse
    {
        try {
            $listingTitle = $listing->title;
            $listingId = $listing->id;

            $listing->delete();

            ActivityLogService::log(
                $request->user(),
                "حذف الإعلان: [{$listingId}] {$listingTitle}",
                $request->ip()
            );

            return response()->json(['message' => 'تم حذف الإعلان نهائياً']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'حدث خطأ أثناء حذف الإعلان'], 500);
        }
    }
}
