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
        Schema::create('agents', function (Blueprint $table) {
            $table->id();

            $table->string('image')->nullable();
            $table->string('nom_complet');
            $table->string('specialite')->nullable();
            $table->string('telephone')->nullable();

            // Pas de clé étrangère, mais nullable pour éviter les erreurs
            $table->unsignedBigInteger('chef_id')->nullable();
            $table->unsignedBigInteger('site_id')->nullable();

            $table->integer('nbr_annee')->default(0);

            $table->json('competences')->nullable();
            $table->decimal('salaire', 10, 2)->nullable();

            $table->date('debut')->nullable();
            $table->date('fin')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};
