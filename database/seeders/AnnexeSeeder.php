<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Annexe;

class AnnexeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $annexes = [
            [
                'nom' => 'Annexe Centre-Ville',
                'ville' => 'Paris',
                'adresse' => '123 Rue de la République',
                'telephone' => '0123456789',
                'manager' => 'Jean Dupont',
                'heures' => '08:00-18:00',
                'color' => '#3498db',
                'urgence_24h' => false
            ],
            [
                'nom' => 'Urgences Nord',
                'ville' => 'Lille',
                'adresse' => '456 Avenue des Champs',
                'telephone' => '0323456789',
                'manager' => 'Marie Martin',
                'heures' => '24h/24',
                'color' => '#e74c3c',
                'urgence_24h' => true
            ],
            // Ajoutez 48 autres annexes ici...
        ];

        foreach ($annexes as $annexe) {
            Annexe::create($annexe);
        }
    }
}
