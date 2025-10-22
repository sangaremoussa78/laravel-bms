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
        Schema::create('contacts', function (Blueprint $table) {
            $table->id();
            $table->string('titre'); // Titre du contact (ex: "Siège Principal", "Standard Téléphonique")
            $table->text('details'); // Détails (ex: "Tour BMS, Avenue Chardy, Plateau")
            $table->string('ville'); // Ville (ex: "Abidjan, Côte d'Ivoire")
            $table->string('horaires'); // Horaires (ex: "Lun - Ven: 8h - 18h | Sam: 9h - 13h")
            $table->text('description'); // Description détaillée
            $table->string('couleur')->default('from-blue-500 to-cyan-500'); // Couleur du dégradé
            $table->integer('ordre')->default(0); // Ordre d'affichage
            $table->boolean('est_actif')->default(true); // Statut actif/inactif
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};
