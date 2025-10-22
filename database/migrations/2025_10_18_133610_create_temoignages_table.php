<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('temoignages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->onDelete('cascade');
            $table->foreignId('agent_id')->constrained('agents')->onDelete('cascade');
            $table->integer('rating');
            $table->text('commentaire');
            $table->string('duree_collaboration');
            $table->json('resultats')->nullable();
            $table->string('statut')->default('en_attente');
            $table->timestamps();

            $table->index(['client_id', 'agent_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('temoignages');
    }
};
