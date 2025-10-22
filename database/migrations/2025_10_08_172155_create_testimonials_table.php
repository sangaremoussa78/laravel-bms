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
        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->onDelete('cascade'); // Référence au client
            $table->integer('rating'); // Note (1-5)
            $table->text('text'); // Texte du témoignage
            $table->json('resultats'); // Résultats mesurables (tableau JSON)
            $table->string('duree'); // Durée (ex: "Client depuis 3 ans")
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('testimonials');
    }
};
