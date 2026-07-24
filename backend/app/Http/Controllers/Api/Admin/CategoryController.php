<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $type = $request->query('type'); // listing or place
        
        $categories = Category::query()
            ->when($type, fn($q) => $q->where('type', $type))
            ->ordered()
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:50',
            'type' => 'required|in:listing,place',
            'order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        // التحقق من عدم وجود تصنيف بنفس الاسم والنوع
        $exists = Category::where('name', $data['name'])
            ->where('type', $data['type'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'التصنيف موجود بالفعل',
            ], 422);
        }

        $category = Category::create($data);

        return response()->json([
            'message' => 'تم إضافة التصنيف بنجاح',
            'category' => $category,
        ], 201);
    }

    public function update(Request $request, Category $category): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:50',
            'order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        // التحقق من عدم وجود تصنيف بنفس الاسم والنوع (باستثناء التصنيف الحالي)
        if (isset($data['name'])) {
            $exists = Category::where('name', $data['name'])
                ->where('type', $category->type)
                ->where('id', '!=', $category->id)
                ->exists();

            if ($exists) {
                return response()->json([
                    'message' => 'التصنيف موجود بالفعل',
                ], 422);
            }
        }

        $category->update($data);

        return response()->json([
            'message' => 'تم تحديث التصنيف بنجاح',
            'category' => $category,
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json([
            'message' => 'تم حذف التصنيف بنجاح',
        ]);
    }
}
