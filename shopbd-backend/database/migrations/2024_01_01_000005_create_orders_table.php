<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->restrictOnDelete();
            $t->string('order_number', 60)->unique();
            $t->enum('status', ['pending', 'processing', 'shipped', 'delivered', 'cancelled'])->default('pending');
            $t->enum('payment_method', ['bkash', 'nagad', 'ssl', 'cod']);
            $t->enum('payment_status', ['pending', 'awaiting', 'paid', 'failed', 'refunded'])->default('pending');
            $t->string('transaction_id')->nullable();
            $t->string('payment_token')->nullable();
            $t->json('shipping_address');
            $t->decimal('subtotal', 12, 2)->default(0);
            $t->decimal('shipping', 10, 2)->default(0);
            $t->decimal('discount', 10, 2)->default(0);
            $t->decimal('total', 12, 2)->default(0);
            $t->string('coupon_code', 40)->nullable();
            $t->text('notes')->nullable();
            $t->timestamps();
            $t->index(['user_id', 'status']);
            $t->index('payment_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};