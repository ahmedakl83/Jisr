<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $type = $request->query('type'); // listing or place
        
        $categories = Category::active()
            ->when($type, fn($q) => $q->where('type', $type))
            ->ordered()
            ->get();

        return response()->json(['categories' => $categories]);
    }
}
