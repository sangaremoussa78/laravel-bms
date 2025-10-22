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
        Schema::create('annexes', function (Blueprint $table) {
            $table->id();
            $table->string('nom'); // Nom de l'annexe
            $table->string('ville'); // Ville
            $table->text('adresse'); // Adresse complète
            $table->string('telephone'); // Numéro de téléphone
            $table->string('manager'); // Nom du manager
            $table->string('heures'); // Horaires d'ouverture
            $table->string('color')->default('from-blue-500 to-cyan-500'); // Couleur du dégradé
            $table->boolean('urgence_24h')->default(false); // Service urgence 24h/24
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('annexes');
    }
};
