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
        Schema::create('candidatures', function (Blueprint $table) {
            $table->id();


            // Référence au poste de recrutement
            $table->foreignId('recrutement_id')
                  ->constrained('recrutements')
                  ->onDelete('cascade');

            // Informations personnelles
            $table->string('nom');
            $table->string('prenom');
            $table->string('telephone');
            $table->string('adresse');
            $table->enum('niveau_etude', [
                'pas_diplome',
                'def',
                'bac',
                'bt1',
                'bt2',
                'licence',
                'master',

            ]);

            // Fichiers
            $table->string('cv_path'); // Chemin vers le fichier CV
            $table->string('diplome_path')->nullable(); // Chemin vers le fichier diplôme (si applicable)

            // Statut de la candidature
            $table->enum('statut', [
                'en_attente',
                'en_cours',
                'acceptee',
                'refusee'
            ])->default('en_attente');

            // Métadonnées
            $table->text('notes')->nullable(); // Notes internes du recruteur
            $table->timestamps();

            // Index pour les recherches
            $table->index(['statut', 'created_at']);
            $table->index('recrutement_id');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('candidatures');
    }
};
