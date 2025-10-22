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
        Schema::create('histoires', function (Blueprint $table) {
            $table->id();

             $table->string('titre');
              $table->string('soustitre');

              $table->text('content_part1');
            $table->text('content_part2');
            $table->string('gradient_from')->default('blue-600');
            $table->string('gradient_to')->default('purple-600');
            $table->string('content_gradient_from')->default('blue-50');
            $table->string('content_gradient_to')->default('purple-50');
            $table->boolean('show_timeline')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('histoires');
    }
};
