<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Product extends Model
{

    protected $fillable = ['category_id', 'name', 'price', 'photo_path'];

    protected $casts = [
        'price' => 'decimal:2',
    ];

    protected $appends = ['photo_url'];

    public function category() : BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function getPhotoUrlAttribute()
    {
        if ($this->photo_path) {
            return Storage::url($this->photo_path);
        }
        return null;
    }
}
