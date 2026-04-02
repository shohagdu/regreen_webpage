<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('banners', function (Blueprint $t) {
            $t->id();
            $t->string('title');
            $t->string('image');
            $t->string('link')->nullable();
            $t->enum('position', ['hero', 'category', 'popup', 'sidebar'])->default('hero');
            $t->enum('status', ['active', 'inactive'])->default('active');
            $t->integer('sort_order')->default(0);
            $t->timestamp('starts_at')->nullable();
            $t->timestamp('ends_at')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('banners');
    }
};