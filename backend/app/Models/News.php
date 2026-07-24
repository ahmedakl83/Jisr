<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class News extends Model
{
    use HasFactory;

    protected $fillable = ['external_id', 'title', 'description', 'content', 'source', 'source_url', 'image', 'image_url', 'category', 'status', 'author_id', 'published_at'];

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'منشور');
    }
}
