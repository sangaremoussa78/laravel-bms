<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\AgentContrat;
use Carbon\Carbon;

class PaiementSeeder extends Seeder
{
    public function run()
    {
        // Récupérer tous les agent_contrats
        $agentContrats = AgentContrat::with(['contrat', 'agent'])->get();

        if ($agentContrats->isEmpty()) {
            $this->command->error('Aucun agent_contrat trouvé!');
            return;
        }

        $paiements = [];

        foreach ($agentContrats as $agentContrat) {
            // Générer entre 1 et 3 paiements par agent_contrat
            $nombrePaiements = rand(1, 3);

            for ($i = 0; $i < $nombrePaiements; $i++) {
                $paiements[] = $this->createPaiementData($agentContrat, $i, $nombrePaiements);
            }
        }

        // Insérer les paiements
        DB::table('paiements')->insert($paiements);

        $this->command->info(count($paiements) . ' paiements insérés avec succès!');
    }

    private function createPaiementData($agentContrat, $indexPaiement, $totalPaiements)
    {
        $dateDebut = Carbon::parse($agentContrat->date_debut);
        $dateFin = Carbon::parse($agentContrat->date_fin);
        $annee = $agentContrat->annee;

        // Calculer le montant du paiement
        $montantData = $this->calculateMontantPaiement(
            $agentContrat->montant_total,
            $indexPaiement,
            $totalPaiements
        );

        // Déterminer les dates
        $datePaiement = $this->generateDatePaiement($dateDebut, $dateFin, $indexPaiement);

        return [
            'contrat_id' => $agentContrat->contrat_id,
            'agent_contrat_id' => $agentContrat->id,
            'montant_total' => $montantData['montant'],
            'type_paiement' => $montantData['type'],
            'date_paiement' => $datePaiement->format('Y-m-d'),
            'mode_paiement' => $this->getModePaiement(),
            'annee' => $annee,
            'statut' => $this->getStatutPaiement($datePaiement),
            'notes' => $this->getNotesPaiement($agentContrat, $indexPaiement, $totalPaiements),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    private function calculateMontantPaiement($montantTotal, $indexPaiement, $totalPaiements)
    {
        if ($totalPaiements == 1) {
            // Paiement unique = montant complet
            return [
                'montant' => $montantTotal,
                'type' => 'complet'
            ];
        }

        if ($indexPaiement < $totalPaiements - 1) {
            // Paiements partiels (sauf le dernier)
            $pourcentage = rand(20, 40); // 20% à 40% du total
            $montant = round(($montantTotal * $pourcentage) / 100, 2);
            return [
                'montant' => $montant,
                'type' => 'partiel'
            ];
        } else {
            // Dernier paiement = le reste
            // On calculera le montant réel après insertion
            return [
                'montant' => 0, // Sera calculé après
                'type' => 'partiel'
            ];
        }
    }

    private function generateDatePaiement($dateDebut, $dateFin, $indexPaiement)
    {
        $debut = $dateDebut->copy();
        $fin = $dateFin->copy();

        // Répartir les paiements sur la durée du contrat
        $dureeContrat = $debut->diffInDays($fin);
        $interval = $dureeContrat / ($indexPaiement + 2); // +2 pour mieux répartir

        $datePaiement = $debut->copy()->addDays($interval * ($indexPaiement + 1));

        // S'assurer que la date est dans la période du contrat
        if ($datePaiement->greaterThan($fin)) {
            $datePaiement = $fin->copy()->subDays(rand(1, 7));
        }

        return $datePaiement;
    }

    private function getModePaiement()
    {
        $modes = ['virement', 'cheque', 'especes', 'carte_bancaire', 'prelevement'];
        return $modes[array_rand($modes)];
    }

    private function getStatutPaiement($datePaiement)
    {
        $now = Carbon::now();

        if ($datePaiement->greaterThan($now)) {
            return 'en_attente';
        } else {
            return rand(0, 10) > 1 ? 'effectue' : 'annule'; // 90% effectué, 10% annulé
        }
    }

    private function getNotesPaiement($agentContrat, $indexPaiement, $totalPaiements)
    {
        $notes = [
            "Paiement pour services de sécurité - Tranche " . ($indexPaiement + 1) . "/$totalPaiements",
            "Règlement agent " . $agentContrat->agent->nom . " - Contrat " . $agentContrat->contrat->numero_contrat,
            "Paiement partiel pour prestations de gardiennage",
            "Règlement selon convention de services",
            "Paiement pour période " . Carbon::parse($agentContrat->date_debut)->format('m/Y'),
            "Honoraires agents de sécurité",
            "Prestation de surveillance et protection"
        ];

        return $notes[array_rand($notes)];
    }
}
