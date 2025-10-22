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
        Schema::create('secretariat_informations', function (Blueprint $table) {
            $table->id();
            $table->json('horaires'); // Stocke les horaires sous forme de JSON
            $table->string('adresse');
            $table->string('localisation_bureau');
            $table->text('informations_complementaires')->nullable();
            $table->string('email_contact');
            $table->string('telephone_contact');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('secretariat_informations');
    }
};
