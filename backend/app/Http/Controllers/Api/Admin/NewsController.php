<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\News;
use App\Services\StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NewsController extends Controller
{
    public function __construct(private StorageService $storageService) {}

    public function index(): JsonResponse
    {
        $news = News::latest()->paginate(20);
        return response()->json($news);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'        => 'required|string|max:300',
            'description'  => 'nullable|string|max:500',
            'content'      => 'required|string',
            'source'       => 'nullable|string|max:200',
            'image'        => 'nullable|string',
            'status'       => 'nullable|in:مسودة,منشور',
            'published_at' => 'nullable|date',
        ]);

        $news = News::create([
            ...$data,
            'author_id'    => $request->user()->id,
            'status'       => $data['status'] ?? 'مسودة',
            'published_at' => $data['published_at'] ?? ($data['status'] === 'منشور' ? now() : null),
        ]);

        return response()->json(['message' => 'تم إنشاء الخبر بنجاح', 'news' => $news], 201);
    }

    public function update(Request $request, News $news): JsonResponse
    {
        $data = $request->validate([
            'title'        => 'sometimes|string|max:300',
            'description'  => 'nullable|string|max:500',
            'content'      => 'sometimes|string',
            'source'       => 'nullable|string|max:200',
            'image'        => 'nullable|string',
            'status'       => 'nullable|in:مسودة,منشور',
            'published_at' => 'nullable|date',
        ]);

        if (isset($data['status']) && $data['status'] === 'منشور' && !$news->published_at) {
            $data['published_at'] = now();
        }

        $news->update($data);

        return response()->json(['message' => 'تم تحديث الخبر بنجاح', 'news' => $news]);
    }

    public function destroy(News $news): JsonResponse
    {
        if ($news->image) {
            $this->storageService->delete($news->image);
        }

        $news->delete();

        return response()->json(['message' => 'تم حذف الخبر بنجاح']);
    }
}
