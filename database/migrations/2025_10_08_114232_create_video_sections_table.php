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
        Schema::create('video_sections', function (Blueprint $table) {
            $table->id();
            $table->string('titre_principal');
            $table->string('sous_titre');
            $table->text('description');
            $table->string('video_url')->nullable(); // URL Cloudinary
            $table->string('video_public_id')->nullable(); // ID public Cloudinary
            $table->string('poster_url')->nullable(); // URL Cloudinary
            $table->string('poster_public_id')->nullable(); // ID public Cloudinary
            $table->string('statistique_entreprises')->default('500+');
            $table->boolean('lecture_automatique')->default(true);
            $table->boolean('son_par_defaut')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('video_sections');
    }
};
