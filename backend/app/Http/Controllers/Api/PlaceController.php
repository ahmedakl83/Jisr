<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Place;
use App\Models\PlaceReview;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PlaceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $isGuest = !$request->user();

        $places = Place::where('status', 'نشط')
            ->when($request->category, fn($q) => $q->where('category', $request->category))
            ->withCount('reviews')
            ->orderByDesc('avg_rating')
            ->paginate(20)
            ->through(function ($place) use ($isGuest) {
                if ($isGuest) {
                    $place->makeHidden(['address', 'phone']);
                }
                return $place;
            });

        return response()->json($places);
    }

    public function show(Request $request, Place $place): JsonResponse
    {
        $isGuest = !$request->user();

        if ($isGuest) {
            $place->makeHidden(['address', 'phone']);
        }

        return response()->json([
            'place'   => $place->load('reviews.user:id,name,avatar_url'),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'        => 'required|string|max:200',
            'description' => 'nullable|string|max:1000',
            'category'    => 'required|string|max:50',
            'address'     => 'required|string|max:300',
            'phone'       => 'nullable|string|max:20',
            'image_url'   => 'nullable|url',
        ]);

        $place = Place::create([
            ...$data,
            'user_id' => $request->user()->id,
            'status'  => 'قيد المراجعة',
        ]);

        return response()->json([
            'message' => 'تم إضافة المكان وهو قيد المراجعة',
            'place'   => $place,
        ], 201);
    }

    public function storeReview(Request $request, Place $place): JsonResponse
    {
        $user = $request->user();

        // منع التقييم المكرر
        $exists = PlaceReview::where('place_id', $place->id)
            ->where('user_id', $user->id)
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'لقد قيّمت هذا المكان مسبقاً'], 422);
        }

        $data = $request->validate([
            'rating'  => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:500',
        ]);

        DB::transaction(function () use ($place, $user, $data) {
            PlaceReview::create([
                'place_id' => $place->id,
                'user_id'  => $user->id,
                'rating'   => $data['rating'],
                'comment'  => $data['comment'] ?? null,
            ]);

            // تحديث متوسط التقييم
            $avgRating = PlaceReview::where('place_id', $place->id)->avg('rating');
            $place->update(['avg_rating' => round($avgRating, 2)]);
        });

        return response()->json(['message' => 'تم إضافة تقييمك بنجاح'], 201);
    }
}
