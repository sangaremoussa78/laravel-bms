<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Contrat;
use App\Models\Agent;
use Carbon\Carbon;

class AgentContratSeeder extends Seeder
{
    public function run()
    {
        // Récupérer tous les agents et contrats
        $agents = Agent::all();
        $contrats = Contrat::all();

        // Vérifier qu'on a assez de données
        if ($agents->isEmpty() || $contrats->isEmpty()) {
            $this->command->error('Veuillez d\'abord peupler les tables agents et contrats!');
            return;
        }

        $agentContrats = [];
        $agentIndex = 0;
        $contratIndex = 0;

        for ($i = 0; $i < 25; $i++) {
            // Utiliser tous les agents en boucle
            $agent = $agents[$agentIndex % $agents->count()];

            // Utiliser les contrats en boucle aussi
            $contrat = $contrats[$contratIndex % $contrats->count()];

            $dateDebut = Carbon::parse($contrat->date_debut);
            $dateFin = Carbon::parse($contrat->date_fin);
            $annee = $dateDebut->year;

            // Vérifier si cette combinaison existe déjà
            $exists = DB::table('agent_contrats')
                ->where('contrat_id', $contrat->id)
                ->where('agent_id', $agent->id)
                ->where('annee', $annee)
                ->exists();

            if (!$exists) {
                $agentContrats[] = [
                    'contrat_id' => $contrat->id,
                    'agent_id' => $agent->id,
                    'date_debut' => $dateDebut->format('Y-m-d'),
                    'date_fin' => $dateFin->format('Y-m-d'),
                    'montant_total' => $this->calculateMontantAgent($contrat->montant_total, $agents->count()),
                    'annee' => $annee,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            $agentIndex++;
            $contratIndex++;

            // Si on a fait le tour de tous les agents, on recommence
            if ($agentIndex >= $agents->count()) {
                $agentIndex = 0;
                $contratIndex++; // Changer de contrat pour varier
            }
        }

        // Insérer les données
        DB::table('agent_contrats')->insert($agentContrats);

        $this->command->info(count($agentContrats) . ' agent_contrats insérés avec succès!');
    }

    private function calculateMontantAgent($montantContrat, $nombreAgentsTotal)
    {
        // Répartir le montant du contrat entre les agents
        // Ici on prend entre 20% et 50% du montant total divisé par le nombre d'agents moyen
        $pourcentage = rand(2000, 5000) / 100; // Entre 20% et 50%
        $montantBase = ($montantContrat * $pourcentage) / 100;

        // Ajuster selon le nombre d'agents (plus d'agents = montant individuel plus bas)
        $nombreAgentsMoyen = max(2, $nombreAgentsTotal / 3); // Éviter la division par 1

        return round($montantBase / $nombreAgentsMoyen, 2);
    }
}
