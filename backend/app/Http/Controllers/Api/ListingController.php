<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Services\StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function __construct(private StorageService $storageService) {}

    public function index(Request $request): JsonResponse
    {
        $listings = Listing::active()
            ->with('user:id,name,avatar_url')
            ->when($request->category, fn($q) => $q->where('category', $request->category))
            ->when($request->city, fn($q) => $q->where('city', $request->city))
            ->when($request->location, fn($q) => $q->where('location', 'like', '%' . $request->location . '%'))
            ->when($request->min_price, fn($q) => $q->where('price', '>=', $request->min_price))
            ->when($request->max_price, fn($q) => $q->where('price', '<=', $request->max_price))
            ->orderByDesc('is_featured')
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($listings);
    }

    public function show(Listing $listing): JsonResponse
    {
        if ($listing->status !== 'نشط') {
            return response()->json(['message' => 'الإعلان غير متاح'], 404);
        }

        return response()->json(['listing' => $listing->load('user:id,name,avatar_url')]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'       => 'required|string|max:200',
            'description' => 'required|string|max:2000',
            'category'    => 'required|string|max:50',
            'price'       => 'nullable|numeric|min:0',
            'city'        => 'nullable|string|max:100',
            'location'    => 'nullable|string|max:200',
            'image_url'   => 'nullable|url',
        ]);

        $listing = $request->user()->listings()->create([
            ...$data,
            'status' => 'قيد المراجعة',
        ]);

        return response()->json([
            'message' => 'تم إنشاء الإعلان وهو قيد المراجعة',
            'listing' => $listing,
        ], 201);
    }

    public function update(Request $request, Listing $listing): JsonResponse
    {
        if ($listing->user_id !== $request->user()->id) {
            return response()->json(['message' => 'ليس لديك صلاحية لتعديل هذا الإعلان'], 403);
        }

        $data = $request->validate([
            'title'       => 'sometimes|string|max:200',
            'description' => 'sometimes|string|max:2000',
            'category'    => 'sometimes|string|max:50',
            'price'       => 'nullable|numeric|min:0',
            'city'        => 'nullable|string|max:100',
            'location'    => 'nullable|string|max:200',
            'image_url'   => 'nullable|url',
        ]);

        // إعادة الإعلان لقيد المراجعة عند التعديل
        $listing->update([...$data, 'status' => 'قيد المراجعة']);

        return response()->json(['message' => 'تم تحديث الإعلان', 'listing' => $listing]);
    }

    public function destroy(Request $request, Listing $listing): JsonResponse
    {
        if ($listing->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'ليس لديك صلاحية لحذف هذا الإعلان'], 403);
        }

        // حذف الصورة من Storage
        if ($listing->image_url) {
            $this->storageService->delete($listing->image_url);
        }

        $listing->delete();

        return response()->json(['message' => 'تم حذف الإعلان بنجاح']);
    }
}
