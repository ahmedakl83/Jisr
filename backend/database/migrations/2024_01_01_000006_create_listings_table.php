<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description');
            $table->string('price');
            $table->string('image')->nullable();
            $table->string('location');
            $table->string('district')->nullable();
            $table->enum('category', ['سكن', 'وظائف', 'أثاث', 'سيارات']);
            $table->enum('status', ['قيد المراجعة', 'نشط', 'مرفوض'])->default('قيد المراجعة');
            $table->boolean('is_featured')->default(false);
            $table->timestamps();

            $table->index('status');
            $table->index('category');
            $table->index('user_id');
            $table->index('is_featured');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('listings');
    }
};
