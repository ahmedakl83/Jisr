<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('places', function (Blueprint $table) {
            $table->string('google_maps_url')->nullable()->after('address');
            $table->json('phones')->nullable()->after('phone'); // مصفوفة من أرقام الهواتف
            $table->string('fax')->nullable()->after('phones');
            $table->json('emails')->nullable()->after('fax'); // مصفوفة من البريد الإلكتروني
            $table->json('social_media')->nullable()->after('emails'); // روابط وسائل التواصل الاجتماعي
        });
    }

    public function down(): void
    {
        Schema::table('places', function (Blueprint $table) {
            $table->dropColumn(['google_maps_url', 'phones', 'fax', 'emails', 'social_media']);
        });
    }
};
