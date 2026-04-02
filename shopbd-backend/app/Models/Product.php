<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'description', 'brand', 'sku', 'category_id',
        'price', 'sale_price', 'stock', 'image', 'status',
        'is_featured', 'is_flash_sale', 'rating', 'reviews_count', 'orders_count',
        'weight', 'dimensions', 'meta_title', 'meta_description',
    ];
    protected $casts = ['is_featured' => 'boolean', 'is_flash_sale' => 'boolean'];

    public function category()   { return $this->belongsTo(Category::class); }
    public function images()     { return $this->hasMany(ProductImage::class); }
    public function variants()   { return $this->hasMany(ProductVariant::class); }
    public function reviews()    { return $this->hasMany(Review::class); }
    public function orderItems() { return $this->hasMany(OrderItem::class); }

    protected static function booted()
    {
        static::created(fn($p) => $p->images()->create(['url' => $p->image, 'is_primary' => true]));
    }
}