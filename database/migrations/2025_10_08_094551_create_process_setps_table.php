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
        Schema::create('process_steps', function (Blueprint $table) { // Correction du nom de table
            $table->id();
            $table->string('titre');
            $table->text('description');
            $table->string('duration');
            $table->string('color_gradient')->default('from-blue-500 to-blue-600'); // Valeur par défaut
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('process_steps'); // Correction du nom de table
    }
};
