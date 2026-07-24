<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class StorageService
{
    private const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    private const BLOCKED_EXTENSIONS = ['exe', 'php', 'js', 'sh', 'bat', 'cmd', 'py', 'rb'];
    private const MAX_SIZE_BYTES     = 10 * 1024 * 1024; // 10MB
    private const AVATAR_SIZE        = 400;

    public function upload(UploadedFile $file, string $folder = 'uploads'): string
    {
        $extension = strtolower($file->getClientOriginalExtension());

        if (in_array($extension, self::BLOCKED_EXTENSIONS)) {
            throw new \InvalidArgumentException('نوع الملف غير مسموح به');
        }

        $filename = Str::uuid() . '.' . $extension;
        $path     = $folder . '/' . $filename;

        if ($folder === 'avatars') {
            $this->uploadAvatar($file, $path);
        } else {
            Storage::disk('public')->putFileAs($folder, $file, $filename);
        }

        return Storage::disk('public')->url($path);
    }

    private function uploadAvatar(UploadedFile $file, string $path): void
    {
        // إذا كان GD متاحاً، نضغط الصورة - وإلا نرفعها كما هي
        if (extension_loaded('gd') && class_exists(\Intervention\Image\ImageManager::class)) {
            try {
                $manager = new \Intervention\Image\ImageManager(new \Intervention\Image\Drivers\Gd\Driver());
                $image   = $manager->read($file->getRealPath());
                $image->cover(self::AVATAR_SIZE, self::AVATAR_SIZE);

                $directory = dirname(Storage::disk('public')->path($path));
                if (!is_dir($directory)) {
                    mkdir($directory, 0755, true);
                }
                $image->save(Storage::disk('public')->path($path));
                return;
            } catch (\Throwable) {
                // fallback to direct upload
            }
        }

        Storage::disk('public')->putFileAs(dirname($path), $file, basename($path));
    }

    public function delete(string $url): void
    {
        // استخراج المسار النسبي من الـ URL
        $path = str_replace(Storage::disk('public')->url(''), '', $url);
        Storage::disk('public')->delete($path);
    }
}
