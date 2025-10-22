<?php

namespace Database\Seeders;

use App\Models\Gallery;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class GallerySeeder extends Seeder
{
    public function run(): void
    {
        $galleries = [
            [
                'titre' => 'Innovation Technologique',
                'soustitre' => 'Solutions avant-gardistes',
                'description' => 'Nous repoussons les limites de la technologie pour créer des solutions innovantes qui anticipent les besoins futurs.',
                'quote' => 'L innovation est notre moteur, la performance notre objectif',
                'gradient_from' => 'from-blue-50',
                'gradient_to' => 'to-cyan-50',
                'visual_gradient_from' => 'from-blue-500',
                'visual_gradient_to' => 'to-cyan-500',
                'visual_titre' => 'Vision Future',
                'commitments' => [
                    'Recherche et développement continu',
                    'Veille technologique internationale',
                    'Prototypes et tests rigoureux',
                    'Adaptation aux nouvelles tendances'
                ],
                'image' => '/images/innovation.jpg'
            ],
            [
                'titre' => 'Excellence Qualité',
                'soustitre' => 'Normes les plus strictes',
                'description' => 'Chaque projet est mené avec une exigence de qualité absolue, garantissant des résultats durables et performants.',
                'quote' => 'La qualité nest pas un acte, mais une habitude',
                'gradient_from' => 'from-green-50',
                'gradient_to' => 'to-emerald-50',
                'visual_gradient_from' => 'from-green-500',
                'visual_gradient_to' => 'to-emerald-500',
                'visual_titre' => 'Standards Élevés',
                'commitments' => [
                    'Contrôles qualité multi-étapes',
                    'Certifications internationales',
                    'Amélioration continue des processus',
                    'Satisfaction client garantie'
                ],
                'image' => '/images/qualite.jpg'
            ],
            [
                'titre' => 'Développement Durable',
                'soustitre' => 'Engagement écologique',
                'description' => 'Nous intégrons les principes du développement durable dans toutes nos activités et décisions stratégiques.',
                'quote' => 'Construire aujourdhui en pensant à demain',
                'gradient_from' => 'from-teal-50',
                'gradient_to' => 'to-green-50',
                'visual_gradient_from' => 'from-teal-500',
                'visual_gradient_to' => 'to-green-500',
                'visual_titre' => 'Éco-Responsable',
                'commitments' => [
                    'Matériaux recyclés et recyclables',
                    'Optimisation énergétique',
                    'Réduction de l\'empreinte carbone',
                    'Partenariats éco-responsables'
                ],
                'image' => '/images/durabilite.jpg'
            ],
            [
                'titre' => 'Support Client',
                'soustitre' => 'Assistance 24/7',
                'description' => 'Notre équipe dédiée vous accompagne à chaque étape pour garantir le succès de votre projet.',
                'quote' => 'Votre réussite est notre priorité absolue',
                'gradient_from' => 'from-orange-50',
                'gradient_to' => 'to-red-50',
                'visual_gradient_from' => 'from-orange-500',
                'visual_gradient_to' => 'to-red-500',
                'visual_titre' => 'Accompagnement',
                'commitments' => [
                    'Assistance technique 24h/24',
                    'Formation et accompagnement',
                    'Réponse sous 2 heures maximum',
                    'Solutions personnalisées'
                ],
                'image' => '/images/support.jpg'
            ],
            [
                'titre' => 'Expertise Métier',
                'soustitre' => 'Spécialistes sectoriels',
                'description' => 'Notre expertise sectorielle nous permet de comprendre vos enjeux spécifiques et de proposer des solutions adaptées.',
                'quote' => 'La expertise fait la différence',
                'gradient_from' => 'from-purple-50',
                'gradient_to' => 'to-pink-50',
                'visual_gradient_from' => 'from-purple-500',
                'visual_gradient_to' => 'to-pink-500',
                'visual_titre' => 'Savoir-Faire',
                'commitments' => [
                    'Équipes hautement qualifiées',
                    'Connaissance approfondie du marché',
                    'Solutions sectorielles spécifiques',
                    'Accompagnement stratégique'
                ],
                'image' => '/images/expertise.jpg'
            ]
        ];

        foreach ($galleries as $gallery) {
            Gallery::create($gallery);
        }
    }
}
