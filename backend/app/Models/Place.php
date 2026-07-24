<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Place extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'name', 'description', 'address', 'google_maps_url', 'phone', 'phones',
        'fax', 'emails', 'social_media', 'category', 'image', 'status', 'avg_rating', 'reviews_count',
    ];

    protected function casts(): array
    {
        return [
            'avg_rating' => 'float',
            'phones' => 'array',
            'emails' => 'array',
            'social_media' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(PlaceReview::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'نشط');
    }
}
