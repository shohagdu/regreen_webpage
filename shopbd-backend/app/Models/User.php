<?php
// ════════════════════════════════════════════════════════════
// User Model
// ════════════════════════════════════════════════════════════
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\SoftDeletes;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable, SoftDeletes;

    protected $fillable = ['name','email','phone','password','role','status','avatar'];
    protected $hidden   = ['password','remember_token'];
    protected $casts    = ['email_verified_at' => 'datetime'];

    public function orders()     { return $this->hasMany(Order::class); }
    public function cartItems()  { return $this->hasMany(CartItem::class); }
    public function reviews()    { return $this->hasMany(Review::class); }
    public function addresses()  { return $this->hasMany(Address::class); }
}
