<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UploadController extends Controller
{
    public function __construct(private StorageService $storageService) {}

    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'file'   => 'required|file|mimes:jpg,jpeg,png,webp|max:10240',
            'folder' => 'nullable|string',
        ]);

        $folder = $request->input('folder', 'uploads');
        $url    = $this->storageService->upload($request->file('file'), $folder);

        return response()->json([
            'message' => 'تم رفع الملف بنجاح',
            'url'     => $url,
        ]);
    }
}
