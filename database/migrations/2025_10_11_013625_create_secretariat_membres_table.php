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
        Schema::create('secretariat_membres', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('titre');
            $table->string('image')->nullable();
            $table->json('fonctions'); // Stocke les missions sous forme de JSON
            $table->json('competences'); // Stocke les compétences sous forme de JSON
            $table->string('email');
            $table->string('telephone');
            $table->string('couleur_gradient'); // Ex: "from-pink-600 to-purple-600"
            $table->string('couleur_badge'); // Ex: "bg-pink-100 text-pink-800"
            $table->string('horaires');
            $table->string('localisation');
            $table->integer('ordre_affichage')->default(0);
            $table->boolean('est_actif')->default(true);
            $table->timestamps();

            // Index pour les recherches
            $table->index(['est_actif', 'ordre_affichage']);
            $table->index('titre');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('secretariat_membres');
    }
};
