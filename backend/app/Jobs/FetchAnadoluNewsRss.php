<?php

namespace App\Jobs;

use App\Models\News;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FetchAnadoluNewsRss implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    private const RSS_URL = 'https://www.aa.com.tr/ar/rss/default?cat=guncel';

    public function handle(): void
    {
        try {
            $response = Http::timeout(30)
                ->withHeaders(['Accept-Language' => 'ar'])
                ->get(self::RSS_URL);

            if (!$response->successful()) {
                Log::warning('FetchAnadoluNewsRss: فشل جلب RSS', ['status' => $response->status()]);
                return;
            }

            $xml = simplexml_load_string($response->body(), 'SimpleXMLElement', LIBXML_NOCDATA);

            if (!$xml || !isset($xml->channel->item)) {
                Log::warning('FetchAnadoluNewsRss: تعذّر تحليل XML');
                return;
            }

            $imported = 0;

            foreach ($xml->channel->item as $item) {
                $externalId = (string) $item->guid;

                // تجاهل الأخبار الموجودة مسبقاً
                if (News::where('external_id', $externalId)->exists()) {
                    continue;
                }

                $title       = (string) $item->title;
                $description = (string) $item->description;
                $link        = (string) $item->link;
                $pubDate     = (string) $item->pubDate;
                $image       = $this->extractImage($item);

                // تأكد أن المحتوى عربي (يحتوي على أحرف عربية)
                if (!$this->isArabic($title)) {
                    continue;
                }

                News::create([
                    'external_id'  => $externalId,
                    'title'        => $title,
                    'description'  => $this->truncate($description, 500),
                    'content'      => $description,
                    'source'       => 'وكالة الأناضول',
                    'source_url'   => $link,
                    'image_url'    => $image,
                    'category'     => 'عام',
                    'status'       => 'منشور',
                    'published_at' => $pubDate ? now()->parse($pubDate) : now(),
                ]);

                $imported++;
            }

            Log::info("FetchAnadoluNewsRss: تم استيراد {$imported} خبر جديد");

        } catch (\Throwable $e) {
            Log::error('FetchAnadoluNewsRss: خطأ غير متوقع', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    private function extractImage(\SimpleXMLElement $item): ?string
    {
        // محاولة استخراج الصورة من media:content أو enclosure
        $namespaces = $item->getNamespaces(true);

        if (isset($namespaces['media'])) {
            $media = $item->children($namespaces['media']);
            if (isset($media->content)) {
                $attrs = $media->content->attributes();
                if (!empty((string) $attrs['url'])) {
                    return (string) $attrs['url'];
                }
            }
        }

        if (isset($item->enclosure)) {
            $attrs = $item->enclosure->attributes();
            if (!empty((string) $attrs['url'])) {
                return (string) $attrs['url'];
            }
        }

        return null;
    }

    private function isArabic(string $text): bool
    {
        return (bool) preg_match('/[\x{0600}-\x{06FF}]/u', $text);
    }

    private function truncate(string $text, int $max): string
    {
        $plain = strip_tags($text);
        return mb_strlen($plain) > $max ? mb_substr($plain, 0, $max) . '...' : $plain;
    }
}
