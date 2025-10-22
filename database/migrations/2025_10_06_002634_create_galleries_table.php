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
        Schema::create('galleries', function (Blueprint $table) {
            $table->id();

            $table->string('titre');
             $table->string('soustitre');

            $table->string('image');
            $table->text('description');


            $table->text('quote');
            $table->string('gradient_from')->default('orange-50');
            $table->string('gradient_to')->default('red-50');
            $table->string('visual_gradient_from')->default('orange-500');
            $table->string('visual_gradient_to')->default('red-500');
            $table->string('visual_titre');
            $table->json('commitments'); // Pour stocker les engagements sous forme de JSON

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('galleries');
    }
};
