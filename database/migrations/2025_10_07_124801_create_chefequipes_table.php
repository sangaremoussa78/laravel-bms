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
        Schema::create('chefequipes', function (Blueprint $table) {
            $table->id();

            $table->string('image')->nullable();
            $table->string('nom_complet');
            $table->string('specialite')->nullable();
            $table->string('telephone')->nullable();

            // Le chef peut ne pas être encore affecté à un site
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
        Schema::dropIfExists('chefequipes');
    }
};
