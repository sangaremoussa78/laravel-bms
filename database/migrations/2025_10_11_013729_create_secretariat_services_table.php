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
        Schema::create('secretariat_services', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->text('description');
            $table->json('details'); // Détails du service sous forme de JSON
            $table->integer('ordre_affichage')->default(0);
            $table->boolean('est_actif')->default(true);
            $table->timestamps();

            // Index
            $table->index(['est_actif', 'ordre_affichage']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('secretariat_services');
    }
};
