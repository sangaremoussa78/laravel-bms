<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Carbon\Carbon;

class ContratFactory extends Factory
{
    public function definition()
    {
        $dateDebut = Carbon::now()->subMonths(rand(1, 12));
        $dateFin = $dateDebut->copy()->addMonths(rand(6, 24));

        return [
            'site_id' => rand(1, 10),
            'client_id' => rand(1, 15),
            'numero_contrat' => 'CONTRAT-' . $this->faker->unique()->numberBetween(1000, 9999) . '-2024',
            'date_debut' => $dateDebut,
            'date_fin' => $dateFin,
            'montant_total' => $this->faker->randomFloat(2, 50000, 500000),
            'description' => $this->faker->sentence(10),
            'statut' => $this->faker->randomElement(['actif', 'suspendu', 'termine']),
        ];
    }
}
