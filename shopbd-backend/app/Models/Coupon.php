<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = ['code', 'type', 'value', 'min_order', 'max_uses', 'uses', 'expires_at', 'status'];
    protected $casts    = ['expires_at' => 'datetime'];

    public function isValid(): bool
    {
        if ($this->status !== 'active') return false;
        if ($this->expires_at && $this->expires_at->isPast()) return false;
        if ($this->max_uses && $this->uses >= $this->max_uses) return false;
        return true;
    }

    public function calculate(float $total): float
    {
        return $this->type === 'percent'
            ? round($total * $this->value / 100)
            : min($this->value, $total);
    }
}