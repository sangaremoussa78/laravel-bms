<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Chefequipe;
use Illuminate\Support\Facades\File;

class ChefEquipeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $chefsEquipe = [
            [
                'nom_complet' => 'Mouhamed GUINDO',
                'specialite' => 'Chef de Sécurité Senior',
                'telephone' => '93 63 74 01',
                'site_id' => 1, // ALASSANE SYLLA 1
                'nbr_annee' => 8,
                'competences' => ['Gestion équipe', 'Planification stratégique', 'Gestion crise', 'Formation personnel'],
                'salaire' => 450000.00,
                'debut' => '2023-06-15',
                'fin' => null,
            ],
            [
                'nom_complet' => 'BENINOIS',
                'specialite' => 'Chef de Site',
                'telephone' => '90 83 21 05',
                'site_id' => 5, // LAHOUCHIE 1 BAROUYA
                'nbr_annee' => 6,
                'competences' => ['Supervision sécurité', 'Coordination équipes', 'Rapports management', 'Audit sécurité'],
                'salaire' => 420000.00,
                'debut' => '2023-08-01',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Issa BERTHE',
                'specialite' => 'Chef d\'Équipe Principal',
                'telephone' => '82 74 14 66',
                'site_id' => 6, // LAHOUCHIE 2 (BAROUYA)
                'nbr_annee' => 7,
                'competences' => ['Management opérationnel', 'Contrôle qualité', 'Résolution conflits', 'Communication'],
                'salaire' => 400000.00,
                'debut' => '2023-09-10',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Ibrahima BOUARE',
                'specialite' => 'Superviseur Régional',
                'telephone' => '91 48 73 63',
                'site_id' => 7, // LAHOUCHIE 3 (TABADAGA)
                'nbr_annee' => 10,
                'competences' => ['Gestion multi-sites', 'Stratégie sécurité', 'Négociation client', 'Budget sécurité'],
                'salaire' => 520000.00,
                'debut' => '2022-11-20',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Seckou Yigo',
                'specialite' => 'Chef Sécurité Résidentielle',
                'telephone' => '60 47 65 79',
                'site_id' => 8, // LAHOUCHIE (MAISON)
                'nbr_annee' => 5,
                'competences' => ['Sécurité VIP', 'Protection résidentielle', 'Discrétion', 'Gestion accès'],
                'salaire' => 380000.00,
                'debut' => '2024-01-01',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Harouna SIDIBE',
                'specialite' => 'Chef d\'Équipe Opérationnel',
                'telephone' => '82 76 91 93',
                'site_id' => 9, // AMI LAHOUCHIE (BAROUYA-TABAKOTO)
                'nbr_annee' => 4,
                'competences' => ['Coordination terrain', 'Gestion planning', 'Suivi performance', 'Rapports opérationnels'],
                'salaire' => 370000.00,
                'debut' => '2024-02-15',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Mouhamed TRAORE',
                'specialite' => 'Chef de Sécurité Industrielle',
                'telephone' => '79 81 24 82',
                'site_id' => 3, // ALASSANE SYLLA 3 (BABARA)
                'nbr_annee' => 9,
                'competences' => ['Sécurité industrielle', 'Protection incendie', 'Procédures d\'urgence', 'Normes sécurité'],
                'salaire' => 480000.00,
                'debut' => '2023-03-10',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Fiston DIABATE',
                'specialite' => 'Chef Coordinateur',
                'telephone' => '77 41 05 65',
                'site_id' => 54, // FISTON DIABATE (INTERPRETE KONATTE)
                'nbr_annee' => 6,
                'competences' => ['Coordination interculturelle', 'Médiation', 'Gestion ressources', 'Planification'],
                'salaire' => 410000.00,
                'debut' => '2024-05-20',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Kone Modibo',
                'specialite' => 'Chef Interprète Sécurité',
                'telephone' => '75 57 70 73',
                'site_id' => 30, // INTERPRETE KONE
                'nbr_annee' => 5,
                'competences' => ['Traduction technique', 'Liaison client', 'Communication interculturelle', 'Négociation'],
                'salaire' => 390000.00,
                'debut' => '2024-01-15',
                'fin' => null,
            ],
            [
                'nom_complet' => 'Daouda Diallo',
                'specialite' => 'Chef de Sécurité Adjoint',
                'telephone' => '79 60 56 17',
                'site_id' => 31, // INTERPRETE DAOUDA
                'nbr_annee' => 4,
                'competences' => ['Support management', 'Formation équipe', 'Contrôle opérationnel', 'Reporting'],
                'salaire' => 360000.00,
                'debut' => '2024-03-01',
                'fin' => null,
            ]
        ];

        foreach ($chefsEquipe as $chefData) {
            // Convertir le tableau de compétences en JSON
            $chefData['competences'] = json_encode($chefData['competences']);

            Chefequipe::create($chefData);
        }

        $this->command->info('10 chefs d\'équipe ont été créés avec succès !');
    }
}
