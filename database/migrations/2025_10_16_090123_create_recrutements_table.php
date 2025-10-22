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
        Schema::create('recrutements', function (Blueprint $table) {
            $table->id();
              $table->string('titre');
            $table->string('type_contrat'); // CDI, CDD, Stage, Alternance, etc.
            $table->string('departement'); // Direction, Secrétariat, Technique, Commercial, etc.
            $table->string('localisation');
            $table->string('salaire')->nullable(); // Fourchette de salaire ou à négocier
            $table->date('date_limite');
            $table->text('description');
            $table->json('responsabilites')->nullable(); // Liste des responsabilités
            $table->json('qualifications')->nullable(); // Liste des qualifications requises
            $table->json('avantages')->nullable(); // Liste des avantages
            $table->string('niveau_experience')->default('Débutant accepté'); // Débutant, Intermédiaire, Confirmé, Expert
            $table->integer('nombre_poste')->default(1);
            $table->boolean('est_actif')->default(true);
            $table->integer('ordre_affichage')->default(0);

            // Index pour les performances
            $table->index('est_actif');
            $table->index('date_limite');
            $table->index('departement');
            $table->index('ordre_affichage');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recrutements');
    }
};
