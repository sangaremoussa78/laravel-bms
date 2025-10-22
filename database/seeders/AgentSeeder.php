<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Agent;
use Carbon\Carbon;

class AgentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $agents = [
            // === 10 PREMIERS AGENTS (CHEFS ET SUPERVISEURS) ===
            [
                'nom_complet' => 'Mouhamed GUINDO',
                'specialite' => 'Chef de Sécurité',
                'telephone' => '93 63 74 01',
                'nbr_annee' => 5,
                'competences' => ['Gestion équipe', 'Surveillance', 'Rapports'],
                'salaire' => 350000.00,
                'debut' => '2024-01-15',
                'fin' => null,
                'chef_id' => null,
                'site_id' => 1,
            ],
            [
                'nom_complet' => 'Issa BERTHE',
                'specialite' => 'Agent de Sécurité',
                'telephone' => '82 74 14 66',
                'nbr_annee' => 3,
                'competences' => ['Ronde', 'Contrôle accès', 'Premiers secours'],
                'salaire' => 250000.00,
                'debut' => '2024-02-01',
                'fin' => null,
                'chef_id' => 1,
                'site_id' => 2,
            ],
            [
                'nom_complet' => 'Ibrahima BOUARE',
                'specialite' => 'Superviseur Sécurité',
                'telephone' => '91 48 73 63',
                'nbr_annee' => 7,
                'competences' => ['Supervision', 'Formation', 'Gestion crise'],
                'salaire' => 400000.00,
                'debut' => '2024-01-10',
                'fin' => null,
                'chef_id' => null,
                'site_id' => 3,
            ],
            [
                'nom_complet' => 'Harouna SIDIBE',
                'specialite' => 'Agent de Sécurité',
                'telephone' => '82 76 91 93',
                'nbr_annee' => 2,
                'competences' => ['Vidéo surveillance', 'Patrouille', 'Rapport journalier'],
                'salaire' => 230000.00,
                'debut' => '2024-03-01',
                'fin' => null,
                'chef_id' => 3,
                'site_id' => 4,
            ],
            [
                'nom_complet' => 'Seckou Yigo',
                'specialite' => 'Garde de Maison',
                'telephone' => '60 47 65 79',
                'nbr_annee' => 4,
                'competences' => ['Surveillance résidentielle', 'Accueil visiteurs', 'Sécurité périmètre'],
                'salaire' => 220000.00,
                'debut' => '2024-01-01',
                'fin' => null,
                'chef_id' => null,
                'site_id' => 5,
            ],
            [
                'nom_complet' => 'BENINOIS',
                'specialite' => 'Chef d\'Équipe',
                'telephone' => '90 83 21 05',
                'nbr_annee' => 6,
                'competences' => ['Management', 'Planification', 'Communication'],
                'salaire' => 380000.00,
                'debut' => '2024-01-01',
                'fin' => null,
                'chef_id' => null,
                'site_id' => 6,
            ],
            [
                'nom_complet' => 'Mouhamed TRAORE',
                'specialite' => 'Agent de Sécurité',
                'telephone' => '79 81 24 82',
                'nbr_annee' => 3,
                'competences' => ['Contrôle accès', 'Ronde nocturne', 'Utilisation équipement'],
                'salaire' => 240000.00,
                'debut' => '2025-02-13',
                'fin' => null,
                'chef_id' => 6,
                'site_id' => 7,
            ],
            [
                'nom_complet' => 'Kone Modibo',
                'specialite' => 'Interprète Sécurité',
                'telephone' => '75 57 70 73',
                'nbr_annee' => 4,
                'competences' => ['Traduction', 'Médiation', 'Communication interculturelle'],
                'salaire' => 320000.00,
                'debut' => '2024-03-03',
                'fin' => null,
                'chef_id' => null,
                'site_id' => 8,
            ],
            [
                'nom_complet' => 'Daouda Diallo',
                'specialite' => 'Agent de Sécurité',
                'telephone' => '79 60 56 17',
                'nbr_annee' => 2,
                'competences' => ['Vigilance', 'Rapport incident', 'Travail équipe'],
                'salaire' => 235000.00,
                'debut' => '2025-05-15',
                'fin' => null,
                'chef_id' => 1,
                'site_id' => 9,
            ],
            [
                'nom_complet' => 'Fiston DIABATE',
                'specialite' => 'Superviseur',
                'telephone' => '77 41 05 65',
                'nbr_annee' => 8,
                'competences' => ['Coordination', 'Audit sécurité', 'Gestion planning'],
                'salaire' => 420000.00,
                'debut' => '2025-08-19',
                'fin' => null,
                'chef_id' => null,
                'site_id' => 10,
            ]
        ];

        // === 90 AGENTS SUPPLÉMENTAIRES ===
        $nomsAgents = [
            'Abdoulaye', 'Moussa', 'Boubacar', 'Amadou', 'Sekou', 'Oumar', 'Mahamadou', 'Bakary', 'Sidi', 'Aliou',
            'Mamadou', 'Souleymane', 'Ibrahim', 'Yacouba', 'Salif', 'Modibo', 'Karim', 'Jean', 'Pierre', 'Paul',
            'Jacques', 'Marc', 'Luc', 'Simon', 'Thomas', 'Philippe', 'David', 'Daniel', 'Michel', 'André',
            'Robert', 'Richard', 'Claude', 'Bernard', 'Eric', 'Patrick', 'Serge', 'Alain', 'Christophe', 'Laurent',
            'Mohamed', 'Ahmed', 'Hassan', 'Ousmane', 'Ismaël', 'Rachid', 'Youssef', 'Khalid', 'Samir', 'Nabil',
            'Kader', 'Farid', 'Hamza', 'Bilal', 'Anwar', 'Tariq', 'Jamal', 'Reda', 'Younes', 'Adil',
            'Lamine', 'Cheick', 'Baba', 'Fodé', 'Mamady', 'Sékouba', 'Ibrahima', 'Alpha', 'Binta', 'Mariam',
            'Aminata', 'Fatoumata', 'Kadiatou', 'Hawa', 'Aïcha', 'Rokia', 'Fanta', 'Nafissatou', 'Sira', 'Djeneba',
            'Kadidia', 'Oumou', 'Salimata', 'Téné', 'Assetou', 'Maimouna', 'Ramatoulaye', 'Sokhna', 'Mame', 'Adama'
        ];

        $prenomsAgents = [
            'Traoré', 'Diallo', 'Kéita', 'Konaté', 'Cissé', 'Sow', 'Coulibaly', 'Diakité', 'Camara', 'Ba',
            'Sarr', 'Diop', 'Ndiaye', 'Fall', 'Gueye', 'Sy', 'Kane', 'Mbaye', 'Faye', 'Niang',
            'Diouf', 'Mbengue', 'Thiam', 'Sane', 'Touré', 'Doumbia', 'Berthé', 'Dembélé', 'Sanogo', 'Ouattara',
            'Yéo', 'Bamba', 'Koné', 'Sidibé', 'Bagayoko', 'Diarra', 'Cissoko', 'Kanté', 'Sako', 'Fofana',
            'Dramé', 'Sissoko', 'Cissé', 'Sangaré', 'Ballo', 'Kourouma', 'Condé', 'Bangoura', 'Soumah', 'Sylla',
            'Barry', 'Baldé', 'Bah', 'Savané', 'Dabo', 'Gassama', 'Mané', 'Sonko', 'Coly', 'Goudiaby',
            'Mendy', 'Badji', 'Ndao', 'Seck', 'Wade', 'Niasse', 'Ly', 'Lo', 'Ka', 'Gueye',
            'Diagne', 'Ndour', 'Samb', 'Tine', 'Gaye', 'Mbacké', 'Diouf', 'Ngom', 'Sène', 'Mbow',
            'Paye', 'Diong', 'Faye', 'Ndiaye', 'Gueye', 'Diop', 'Sarr', 'Fall', 'Ba', 'Sow'
        ];

        $specialites = [
            'Agent de Sécurité', 'Garde de Site', 'Agent de Surveillance', 'Agent de Contrôle Accès',
            'Agent de Ronde', 'Agent de Vidéo Surveillance', 'Agent de Sécurité Incendie',
            'Agent de Protection', 'Agent de Sécurité Mobile', 'Agent de Sécurité Résidentielle'
        ];

        $competencesBase = [
            ['Contrôle accès', 'Ronde', 'Rapport incident'],
            ['Vidéo surveillance', 'Vigilance', 'Communication'],
            ['Premiers secours', 'Accueil', 'Observation'],
            ['Patrouille', 'Contrôle véhicules', 'Tenue registre'],
            ['Utilisation radio', 'Gestion foule', 'Respect procédures'],
            ['Détection anomalie', 'Intervention rapide', 'Travail équipe'],
            ['Connaissance site', 'Réactivité', 'Discrétion'],
            ['Respect horaire', 'Présentation soignée', 'Ponctualité']
        ];

        // Générer 90 agents supplémentaires
        for ($i = 11; $i <= 100; $i++) {
            $nom = $nomsAgents[array_rand($nomsAgents)];
            $prenom = $prenomsAgents[array_rand($prenomsAgents)];

            $agents[] = [
                'nom_complet' => $nom . ' ' . $prenom,
                'specialite' => $specialites[array_rand($specialites)],
                'telephone' => $this->generatePhoneNumber(),
                'nbr_annee' => rand(1, 8),
                'competences' => $competencesBase[array_rand($competencesBase)],
                'salaire' => rand(220000, 280000),
                'debut' => $this->generateRandomDate('2024-01-01', '2025-09-01'),
                'fin' => (rand(0, 10) > 8) ? $this->generateRandomDate('2025-01-01', '2025-12-31') : null,
                'chef_id' => (rand(0, 10) > 3) ? rand(1, 10) : null, // 70% ont un chef
                'site_id' => rand(1, 67), // Répartir sur les 67 sites
            ];
        }

        foreach ($agents as $agentData) {
            // Convertir le tableau de compétences en JSON
            $agentData['competences'] = json_encode($agentData['competences']);

            Agent::create($agentData);
        }

        $this->command->info('100 agents ont été créés avec succès !');
    }

    /**
     * Génère un numéro de téléphone malien aléatoire
     */
    private function generatePhoneNumber(): string
    {
        $prefixes = ['76', '77', '78', '79', '90', '91', '92', '93', '94', '95'];
        $prefix = $prefixes[array_rand($prefixes)];

        $number = '';
        for ($i = 0; $i < 6; $i++) {
            $number .= rand(0, 9);
        }

        return $prefix . ' ' . substr($number, 0, 2) . ' ' . substr($number, 2, 2) . ' ' . substr($number, 4, 2);
    }

    /**
     * Génère une date aléatoire entre deux dates
     */
    private function generateRandomDate(string $start, string $end): string
    {
        $startTimestamp = strtotime($start);
        $endTimestamp = strtotime($end);

        $randomTimestamp = mt_rand($startTimestamp, $endTimestamp);

        return date('Y-m-d', $randomTimestamp);
    }
}
