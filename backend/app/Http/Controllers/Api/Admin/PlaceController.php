<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Place;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlaceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $places = Place::with('user:id,name,email')
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->category, fn($q) => $q->where('category', $request->category))
            ->latest()
            ->paginate(20);

        return response()->json($places);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:200',
            'description' => 'required|string|max:2000',
            'category' => 'required|string|max:50',
            'address' => 'required|string|max:300',
            'google_maps_url' => 'nullable|url',
            'phone' => 'nullable|string|max:50',
            'phones' => 'nullable|array',
            'phones.*' => 'string|max:50',
            'fax' => 'nullable|string|max:50',
            'emails' => 'nullable|array',
            'emails.*' => 'email|max:100',
            'social_media' => 'nullable|array',
            'social_media.*' => 'url',
            'image_url' => 'nullable|url',
        ]);

        $place = Place::create([
            ...$data,
            'user_id' => $request->user()->id,
            'status' => 'نشط',
            'avg_rating' => 0,
            'reviews_count' => 0,
        ]);

        return response()->json([
            'message' => 'تم إضافة المكان بنجاح',
            'place' => $place,
        ], 201);
    }

    public function update(Request $request, Place $place): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:200',
            'description' => 'sometimes|string|max:2000',
            'category' => 'sometimes|string|max:50',
            'address' => 'sometimes|string|max:300',
            'google_maps_url' => 'nullable|url',
            'phone' => 'nullable|string|max:50',
            'phones' => 'nullable|array',
            'phones.*' => 'string|max:50',
            'fax' => 'nullable|string|max:50',
            'emails' => 'nullable|array',
            'emails.*' => 'email|max:100',
            'social_media' => 'nullable|array',
            'social_media.*' => 'url',
            'image_url' => 'nullable|url',
            'status' => 'sometimes|in:نشط,غير نشط',
        ]);

        $place->update($data);

        return response()->json([
            'message' => 'تم تحديث المكان بنجاح',
            'place' => $place,
        ]);
    }

    public function destroy(Place $place): JsonResponse
    {
        $place->delete();

        return response()->json([
            'message' => 'تم حذف المكان بنجاح',
        ]);
    }
}
