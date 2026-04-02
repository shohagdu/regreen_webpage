<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('products', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('slug')->unique();
            $t->text('description')->nullable();
            $t->string('brand', 100)->nullable();
            $t->string('sku', 80)->nullable()->unique();
            $t->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $t->decimal('price', 12, 2)->default(0);
            $t->decimal('sale_price', 12, 2)->default(0);
            $t->unsignedInteger('stock')->default(0);
            $t->string('image')->nullable();
            $t->enum('status', ['active', 'inactive', 'draft'])->default('active');
            $t->boolean('is_featured')->default(false);
            $t->boolean('is_flash_sale')->default(false);
            $t->decimal('rating', 3, 2)->default(0);
            $t->unsignedInteger('reviews_count')->default(0);
            $t->unsignedInteger('orders_count')->default(0);
            $t->string('weight', 30)->nullable();
            $t->string('dimensions', 60)->nullable();
            $t->string('meta_title')->nullable();
            $t->text('meta_description')->nullable();
            $t->timestamps();
            $t->softDeletes();
            $t->index(['status', 'is_featured']);
            $t->index(['status', 'is_flash_sale']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};