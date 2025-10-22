<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('agent_contrats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contrat_id')->constrained()->onDelete('cascade'); // Décommentez cette ligne
            $table->foreignId('agent_id')->constrained()->onDelete('cascade');
            $table->date('date_debut');
            $table->date('date_fin');
            $table->decimal('montant_total', 15, 2); // Montant pour cet agent dans ce contrat
            $table->integer('annee');
            $table->timestamps();

            $table->unique(['contrat_id', 'agent_id', 'annee']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('agent_contrats');
    }
};
