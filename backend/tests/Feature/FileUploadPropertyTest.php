<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * اختبارات خصائص رفع الملفات
 * تغطي: المتطلبات 7.2، 8.1، 8.2، 8.4
 */
class FileUploadPropertyTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');

        $role = Role::create(['name' => 'مستخدم', 'description' => 'مستخدم عادي']);
        Role::create(['name' => 'مدير النظام', 'description' => 'مدير النظام']);

        $this->user = User::factory()->create([
            'role_id'     => $role->id,
            'is_verified' => true,
            'status'      => 'نشط',
        ]);
    }

    // ─── الخاصية 17: رفع الملفات يعيد URL فريداً (المتطلبات 8.1، 8.2) ───────

    /** @test */
    public function property_each_upload_returns_unique_url(): void
    {
        $urls = [];

        // رفع نفس الملف عدة مرات
        for ($i = 0; $i < 5; $i++) {
            $file = UploadedFile::fake()->image("test_{$i}.jpg", 100, 100);

            $response = $this->actingAs($this->user)
                ->postJson('/api/upload', [
                    'file'   => $file,
                    'folder' => 'listings',
                ]);

            $response->assertStatus(200);
            $response->assertJsonStructure(['url']);

            $url = $response->json('url');
            $this->assertNotEmpty($url);

            // الخاصية: كل URL يجب أن يكون فريداً
            $this->assertNotContains($url, $urls, "URL يجب أن يكون فريداً في كل رفع");
            $urls[] = $url;
        }

        // التحقق من أن جميع الـ URLs فريدة
        $this->assertCount(5, array_unique($urls));
    }

    /** @test */
    public function property_uploaded_file_organized_by_folder(): void
    {
        $folders = ['avatars', 'listings', 'documents'];

        foreach ($folders as $folder) {
            $file = UploadedFile::fake()->image("test.jpg", 100, 100);

            $response = $this->actingAs($this->user)
                ->postJson('/api/upload', [
                    'file'   => $file,
                    'folder' => $folder,
                ]);

            $response->assertStatus(200);

            // الخاصية: الـ URL يجب أن يحتوي على اسم المجلد
            $url = $response->json('url');
            $this->assertStringContainsString($folder, $url);
        }
    }

    // ─── الخاصية 15: رفض الملفات غير المدعومة أو الكبيرة (المتطلبات 7.2، 8.4) ─

    /** @test */
    public function property_executable_files_always_rejected(): void
    {
        $dangerousFiles = [
            UploadedFile::fake()->create('malware.exe', 100, 'application/octet-stream'),
            UploadedFile::fake()->create('script.sh', 100, 'application/x-sh'),
            UploadedFile::fake()->create('backdoor.php', 100, 'application/x-php'),
        ];

        foreach ($dangerousFiles as $file) {
            $response = $this->actingAs($this->user)
                ->postJson('/api/upload', ['file' => $file]);

            // الخاصية: الملفات التنفيذية يجب أن تُرفض دائماً
            $this->assertContains(
                $response->status(),
                [422, 415, 400],
                "الملف {$file->getClientOriginalName()} يجب أن يُرفض"
            );
        }
    }

    /** @test */
    public function property_oversized_files_rejected(): void
    {
        // ملف أكبر من 10MB
        $largeFile = UploadedFile::fake()->create('large.jpg', 11000, 'image/jpeg'); // 11MB

        $response = $this->actingAs($this->user)
            ->postJson('/api/upload', [
                'file'   => $largeFile,
                'folder' => 'listings',
            ]);

        // الخاصية: الملفات الكبيرة يجب أن تُرفض
        $response->assertStatus(422);
    }

    /** @test */
    public function property_supported_image_formats_accepted(): void
    {
        $supportedFormats = [
            UploadedFile::fake()->image('photo.jpg', 100, 100),
            UploadedFile::fake()->image('photo.png', 100, 100),
            UploadedFile::fake()->image('photo.webp', 100, 100),
        ];

        foreach ($supportedFormats as $file) {
            $response = $this->actingAs($this->user)
                ->postJson('/api/upload', [
                    'file'   => $file,
                    'folder' => 'listings',
                ]);

            // الخاصية: الصيغ المدعومة يجب أن تُقبل
            $response->assertStatus(200);
        }
    }

    /** @test */
    public function property_upload_requires_authentication(): void
    {
        $file = UploadedFile::fake()->image('test.jpg');

        $response = $this->postJson('/api/upload', ['file' => $file]);

        // الخاصية: رفع الملفات يتطلب مصادقة
        $response->assertStatus(401);
    }
}
