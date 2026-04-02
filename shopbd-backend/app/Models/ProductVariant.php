<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductVariant extends Model
{
    protected $fillable = ['product_id', 'name', 'options', 'price_adjustment', 'stock', 'sku'];
    protected $casts    = ['options' => 'array'];

    public function product() { return $this->belongsTo(Product::class); }
}