<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // اسم التصنيف
            $table->enum('type', ['listing', 'place']); // نوع التصنيف: سوق أو دليل
            $table->integer('order')->default(0); // ترتيب العرض
            $table->boolean('is_active')->default(true); // حالة التصنيف
            $table->timestamps();
            
            $table->unique(['name', 'type']); // منع التكرار
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
