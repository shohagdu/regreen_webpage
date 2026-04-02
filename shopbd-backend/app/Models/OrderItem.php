<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    protected $fillable = ['order_id', 'product_id', 'variant_id', 'qty', 'price', 'subtotal', 'product_snapshot'];
    protected $casts    = ['product_snapshot' => 'array'];

    public function product() { return $this->belongsTo(Product::class)->withTrashed(); }
    public function order()   { return $this->belongsTo(Order::class); }
}