<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('contrats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('site_id')->constrained()->onDelete('cascade');
            $table->foreignId('client_id')->constrained()->onDelete('cascade');
            $table->string('numero_contrat')->unique();
            $table->date('date_debut');
            $table->date('date_fin');
            $table->decimal('montant_total', 15, 2);
            $table->text('description')->nullable();
            $table->enum('statut', ['actif', 'suspendu', 'termine'])->default('actif');
            $table->timestamps(); // Retirez le json('agents_contrat')
        });
    }

    public function down()
    {
        Schema::dropIfExists('contrats');
    }
};
