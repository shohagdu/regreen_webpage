<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'order_number', 'status', 'payment_method', 'payment_status',
        'transaction_id', 'payment_token', 'shipping_address',
        'subtotal', 'shipping', 'discount', 'total', 'notes', 'coupon_code',
    ];
    protected $casts = ['shipping_address' => 'array'];

    public function user()  { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(OrderItem::class); }
}