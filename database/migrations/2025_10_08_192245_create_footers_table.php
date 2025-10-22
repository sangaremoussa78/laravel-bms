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
        Schema::create('footers', function (Blueprint $table) {
            $table->id();
            $table->string('nom_entreprise'); // Nom de l'entreprise
            $table->string('slogan'); // Slogan sous le nom
            $table->text('description'); // Description de l'entreprise
            $table->string('telephone'); // Numéro de téléphone
            $table->string('email'); // Adresse email
            $table->string('adresse'); // Adresse physique
            $table->string('horaires'); // Horaires d'ouverture
            $table->string('couleur_principale')->default('from-gray-900 to-blue-900'); // Couleur du dégradé
            $table->json('liens_services'); // Liste des services (tableau JSON)
            $table->json('liens_legaux'); // Liens légaux (tableau JSON)
            $table->string('copyright'); // Texte de copyright
            $table->boolean('est_actif')->default(true); // Statut actif/inactif
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('footers');
    }
};
