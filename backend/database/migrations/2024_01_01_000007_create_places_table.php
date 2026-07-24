<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('places', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description');
            $table->string('address')->nullable();
            $table->string('phone')->nullable();
            $table->enum('category', ['حكومي', 'مطاعم', 'صحة', 'تعليم', 'عقارات', 'سياحة']);
            $table->string('image')->nullable();
            $table->enum('status', ['قيد المراجعة', 'نشط'])->default('قيد المراجعة');
            $table->decimal('avg_rating', 3, 2)->default(0);
            $table->unsignedInteger('reviews_count')->default(0);
            $table->timestamps();

            $table->index('category');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('places');
    }
};
