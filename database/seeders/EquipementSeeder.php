<?php

namespace Database\Seeders;

use App\Models\Equipement;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class EquipementSeeder extends Seeder
{
    public function run(): void
    {
        $equipements = [
            [
                'nom' => 'Caméra HD 4K avec Vision Nocturne',
                'description' => 'Caméra de surveillance haute définition avec vision nocturne avancée et détection de mouvement intelligente. Idéale pour la surveillance 24h/24 avec une qualité d\'image exceptionnelle.',
                'caracteristiques' => [
                    'Résolution 4K Ultra HD (3840 x 2160 pixels)',
                    'Vision nocturne couleur jusqu\'à 30 mètres',
                    'Détection de mouvement intelligente avec analyse IA',
                    'Audio bidirectionnel intégré',
                    'Résistance aux intempéries IP67',
                    'Angle de vision 120° grand angle',
                    'Stockage cloud et local simultané'
                ],
                'avantages' => [
                    'Images cristallines jour et nuit grâce à la technologie Starlight',
                    'Alertes en temps réel sur smartphone avec captures d\'écran',
                    'Communication directe via l\'application mobile dédiée',
                    'Installation facile et rapide sans travaux importants',
                    'Conforme aux normes de sécurité européennes RGPD',
                    'Économie d\'énergie avec mode veille intelligent',
                    'Mises à jour firmware automatiques'
                ]
            ],
            [
                'nom' => 'Système d\'Alarme Sans Fil Intégré',
                'description' => 'Système d\'alarme complet sans fil avec centrale intelligente, capteurs multiples et connectivité avancée pour une protection optimale de votre habitat ou entreprise.',
                'caracteristiques' => [
                    'Centrale connectée 4G/WiFi avec batterie de secours',
                    'Capteurs d\'ouverture sans fil portée 100m',
                    'Détecteurs de mouvement PIR à double technologie',
                    'Sirène intérieure/extérieure 110 dB',
                    'Autonomie de batterie 24h en mode secours',
                    'Communication cryptée AES-256',
                    'Compatibilité avec assistants vocaux'
                ],
                'avantages' => [
                    'Installation sans travaux en 30 minutes maximum',
                    'Contrôle à distance complet via application dédiée',
                    'Notifications instantanées avec photos en cas d\'intrusion',
                    'Scalable selon vos besoins avec modules additionnels',
                    'Maintenance simplifiée avec diagnostics automatiques',
                    'Assistance technique 24h/24 incluse',
                    'Réduction jusqu\'à 30% sur les assurances'
                ]
            ],
            [
                'nom' => 'Contrôle d\'Accès Biométrique Avancé',
                'description' => 'Système de contrôle d\'accès sécurisé utilisant la reconnaissance biométrique digitale pour un accès restreint et traçable aux zones sensibles.',
                'caracteristiques' => [
                    'Reconnaissance digitale algorithmes avancés',
                    'Capacité : 1000 empreintes + 3000 badges',
                    'Journal des accès détaillé avec horodatage',
                    'Porte-clos électromagnétique 500kg',
                    'Alimentation de secours 12h minimum',
                    'Écran tactile couleur 4,3 pouces',
                    'Antiblocage mécanique intégré'
                ],
                'avantages' => [
                    'Sécurité maximale sans risque de perte/vol de clés',
                    'Traçabilité complète des accès avec rapports PDF',
                    'Accès rapide en moins de 0,8 seconde',
                    'Réduction des coûts de gestion des accès',
                    'Intégration facile avec systèmes existants',
                    'Alertes anti-forçage et tentatives multiples',
                    'Conforme normes ANSSI et ISO 27001'
                ]
            ],
            [
                'nom' => 'Détecteur de Fumée Intelligent Connecté',
                'description' => 'Détecteur de fumée connecté dernière génération avec alerte précoce, autodiagnostic et notification mobile pour une protection incendie optimale.',
                'caracteristiques' => [
                    'Détection photovoltaïque double chambre',
                    'Test automatique hebdomadaire avec rapport',
                    'Alarme sonore 85 dB + Strobe LED',
                    'Autonomie batterie lithium 10 ans',
                    'Indicateur LED de statut tricolore',
                    'Capteur de température intégré',
                    'Interconnexion sans fil entre détecteurs'
                ],
                'avantages' => [
                    'Protection incendie 24h/24 avec monitoring',
                    'Alertes sur smartphone même en absence',
                    'Maintenance prédictive avec alertes préventives',
                    'Conforme aux normes NF EN 14604 et NF',
                    'Installation sans fil en quelques minutes',
                    'Garantie décennale constructeur',
                    'Compatibilité avec tous les systèmes d\'alarme'
                ]
            ],
            [
                'nom' => 'Système de Vidéosurveillance IP Professionnel',
                'description' => 'Solution complète de vidéosurveillance IP avec enregistrement cloud, analytique comportementale et gestion centralisée multi-sites.',
                'caracteristiques' => [
                    'Enregistrement continu 24/7 4 canaux simultanés',
                    'Stockage cloud sécurisé crypté AES-256',
                    'Analytique intelligente comportements suspects',
                    'Vision 360° avec correction numérique',
                    'Compatibilité multiplateforme Windows/macOS/Android/iOS',
                    'NVR 4K avec disque dur 4To inclus',
                    'PoE intégré pour alimentation simplifiée'
                ],
                'avantages' => [
                    'Surveillance continue sans interruption',
                    'Accès aux images depuis n\'importe où dans le monde',
                    'Détection comportementale avec apprentissage IA',
                    'Stockage illimité optionnel avec archivage intelligent',
                    'Support technique dédié avec intervention rapide',
                    'Réduction coûts stockage avec compression avancée',
                    'Conforme RGPD avec floutage automatique'
                ]
            ],
            [
                'nom' => 'Badgeuse Numérique avec QR Code Dynamique',
                'description' => 'Système de pointage moderne utilisant la technologie QR code dynamique pour un suivi précis du personnel et une gestion RH optimisée.',
                'caracteristiques' => [
                    'Génération de QR codes dynamiques sécurisés',
                    'Interface tactile capacitive 7 pouces',
                    'Rapports automatiques exports Excel/PDF',
                    'Synchronisation cloud temps réel',
                    'Multi-utilisateurs illimités avec profils',
                    'Reconnaissance faciale optionnelle',
                    'Module de gestion des plannings intégré'
                ],
                'avantages' => [
                    'Élimination des badges physiques et frais associés',
                    'Rapports en temps réel avec analyses avancées',
                    'Réduction des erreurs de pointage à moins de 0,1%',
                    'Interface intuitive formation 5 minutes',
                    'Intégration facile avec logiciels RH existants',
                    'Alertes automatiques heures supplémentaires',
                    'Conforme code du travail avec preuves horodatées'
                ]
            ]
        ];

        foreach ($equipements as $equipementData) {
            Equipement::create([
                'nom' => $equipementData['nom'],
                'description' => $equipementData['description'],
                'image' => null, // L'image sera chargée plus tard via l'interface admin
                'caracteristiques' => $equipementData['caracteristiques'],
                'avantages' => $equipementData['avantages']
            ]);
        }

        $this->command->info('✅ ' . count($equipements) . ' équipements créés avec succès.');
        $this->command->info('📸 Les images pourront être ajoutées via l\'interface d\'administration.');
    }
}
