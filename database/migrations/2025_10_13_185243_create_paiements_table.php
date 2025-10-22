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
    Schema::create('paiements', function (Blueprint $table) {
        $table->id();
        $table->foreignId('contrat_id')->constrained('contrats')->onDelete('cascade');
        $table->foreignId('agent_contrat_id')->constrained('agent_contrats')->onDelete('cascade');

        $table->decimal('montant_total', 15, 2);
        $table->enum('type_paiement', ['complet', 'partiel']);
        $table->date('date_paiement');
        $table->string('mode_paiement');
        $table->integer('annee');
        $table->enum('statut', ['effectue', 'en_attente', 'annule'])->default('effectue');
        $table->text('notes')->nullable();
        $table->timestamps();

        // ✅ Index corrigés :
        $table->index(['contrat_id', 'annee']);
          $table->index(['agent_contrat_id', 'annee']);

        $table->index(['annee', 'date_paiement']);
        $table->index('type_paiement');
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
