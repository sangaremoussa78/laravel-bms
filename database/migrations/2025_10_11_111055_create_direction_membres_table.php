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
        Schema::create('direction_membres', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('titre');
            $table->string('image')->nullable();
            $table->json('fonctions'); // Stocke les missions sous forme de JSON
            $table->json('competences')->nullable(); // Stocke les compétences sous forme de JSON
            $table->string('email');
            $table->string('telephone');
            $table->integer('ordre_affichage')->default(0);
            $table->boolean('est_actif')->default(true);
            $table->timestamps();

            // Index pour les recherches et l'optimisation
            $table->index(['est_actif', 'ordre_affichage']);
            $table->index('titre');
            $table->index('nom');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('direction_membres');
    }
};
