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
        Schema::create('diaporamas', function (Blueprint $table) {
            $table->id();
               $table->string('image'); // URL de l'image
            $table->string('titre'); // Titre principal
            $table->string('text_evidence'); // Texte en évidence
            $table->text('description'); // Description
            $table->string('button1_text'); // Texte du premier bouton
            $table->string('button2_text'); // Texte du deuxième bouton
            $table->boolean('is_active')->default(true); // Statut actif/inactif
   
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('diaporamas');
    }
};
