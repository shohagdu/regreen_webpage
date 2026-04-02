<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    protected $fillable = ['title', 'image', 'link', 'position', 'status', 'sort_order', 'starts_at', 'ends_at'];
    protected $casts    = ['starts_at' => 'datetime', 'ends_at' => 'datetime'];
}