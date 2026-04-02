<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = ['user_id', 'product_id', 'rating', 'comment', 'status'];

    public function user()    { return $this->belongsTo(User::class); }
    public function product() { return $this->belongsTo(Product::class); }

    protected static function booted()
    {
        static::saved(function ($review) {
            $product = $review->product;
            $product->update([
                'rating'        => $product->reviews()->where('status', 'approved')->avg('rating'),
                'reviews_count' => $product->reviews()->where('status', 'approved')->count(),
            ]);
        });
    }
}