<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\News;
use Illuminate\Http\JsonResponse;

class NewsController extends Controller
{
    public function index(): JsonResponse
    {
        $news = News::where('status', 'منشور')
            ->latest()
            ->paginate(20);

        return response()->json($news);
    }

    public function show(News $news): JsonResponse
    {
        if ($news->status !== 'منشور') {
            return response()->json(['message' => 'الخبر غير متاح'], 404);
        }

        return response()->json($news);
    }
}
