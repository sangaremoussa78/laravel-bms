<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Site;
use App\Models\Client;

class SiteSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Récupérer tous les clients pour les associer aux sites
        $clients = Client::all()->keyBy('nom');

        $sites = [
            // Sites pour Alassane SYLLA
            [
                'nom' => 'ALASSANE SYLLA 1',
                'client_id' => $clients['Alassane SYLLA']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1500000,
                'nombre_agents' => 5,
                'commentaire' => 'Site principal - Travaux démarrés'
            ],
            [
                'nom' => 'ALASSANE SYLLA 2',
                'client_id' => $clients['Alassane SYLLA']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2100000,
                'nombre_agents' => 7,
                'commentaire' => 'Site secondaire'
            ],
            [
                'nom' => 'ALASSANE SYLLA 3 (BABARA)',
                'client_id' => $clients['Alassane SYLLA']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1500000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Babara - Chef: Mouhamed TRAORE'
            ],
            [
                'nom' => 'ALASSANE SYLLA 4',
                'client_id' => $clients['Alassane SYLLA']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1800000,
                'nombre_agents' => 6,
                'commentaire' => 'Nouveau site'
            ],

            // Sites pour LAHOUICHIE
            [
                'nom' => 'LAHOUCHIE 1 BAROUYA',
                'client_id' => $clients['LAHOUICHIE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Barouya - Chef: BENINOIS'
            ],
            [
                'nom' => 'LAHOUCHIE 2 (BAROUYA)',
                'client_id' => $clients['LAHOUICHIE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Barouya 2 - Chef: Issa BERTHE'
            ],
            [
                'nom' => 'LAHOUCHIE 3 (TABADAGA)',
                'client_id' => $clients['LAHOUICHIE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Tabadaga - Chef: Ibrahima BOUARE'
            ],
            [
                'nom' => 'LAHOUCHIE (MAISON)',
                'client_id' => $clients['LAHOUICHIE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 250000,
                'nombre_agents' => 1,
                'commentaire' => 'Résidence personnelle - Garde: Seckou Yigo'
            ],
            [
                'nom' => 'AMI LAHOUCHIE (BAROUYA-TABAKOTO)',
                'client_id' => $clients['LAHOUICHIE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Barouya-Tabakoto - Chef: Harouna SIDIBE'
            ],

            // Sites pour Lamine KONATE (JIN HI LAMINE)
            [
                'nom' => 'JIN HI LAMINE (KOFFI 1)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Koffi 1'
            ],
            [
                'nom' => 'JIN HI LAMINE (SANSANTO)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Sansanto'
            ],
            [
                'nom' => 'JIN HI LAMINE (BETIYA)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2400000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Betiya - Principal'
            ],
            [
                'nom' => 'JIN HI LAMINE (BETIYA 2)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Betiya secondaire'
            ],
            [
                'nom' => 'JIN HI LAMINE (TABAKOTO 1)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2400000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Tabakoto principal'
            ],
            [
                'nom' => 'JIN HI LAMINE (TABAKOTO ROUTE MINIER)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1800000,
                'nombre_agents' => 6,
                'commentaire' => 'Route minière'
            ],
            [
                'nom' => 'JIN HI LAMINE (KOFFI 2)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2400000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Koffi 2'
            ],
            [
                'nom' => 'JIN HI LAMINE (YATIYA 1)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Yatiya 1'
            ],
            [
                'nom' => 'JIN HI LAMINE (KOFFI 3)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Koffi 3'
            ],
            [
                'nom' => 'JIN HI LAMINE (YATIYA 2)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1800000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Yatiya 2'
            ],
            [
                'nom' => 'JIN HI LAMINE (HEREMAKONO)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1500000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Heremakono principal'
            ],
            [
                'nom' => 'JIN HI LAMINE (HEREMAKONO 2)',
                'client_id' => $clients['Lamine KONATE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Heremakono secondaire'
            ],

            // Sites pour LYKE
            [
                'nom' => 'LYKE 1',
                'client_id' => $clients['LYKE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Lyke 1'
            ],
            [
                'nom' => 'LYKE 2',
                'client_id' => $clients['LYKE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Lyke 2'
            ],

            // Sites pour ZHOU FENG
            [
                'nom' => 'ZHOU FENG 1',
                'client_id' => $clients['ZHOU FENG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Zhou Feng 1'
            ],
            [
                'nom' => 'ZHOU FENG 2',
                'client_id' => $clients['ZHOU FENG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Zhou Feng 2'
            ],

            // Sites pour SAM JUL
            [
                'nom' => 'SAM JUL 1',
                'client_id' => $clients['SAM JUL']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Sam Jul 1'
            ],
            [
                'nom' => 'SAM JUL 2',
                'client_id' => $clients['SAM JUL']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Sam Jul 2'
            ],

            // Sites pour ZHANG JUL
            [
                'nom' => 'ZHANG JUL',
                'client_id' => $clients['ZHANG JUL']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Zhang Jul'
            ],
            [
                'nom' => 'ZHANG JUL MAISON',
                'client_id' => $clients['ZHANG JUL']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 500000,
                'nombre_agents' => 2,
                'commentaire' => 'Résidence Zhang Jul'
            ],

            // Sites pour LOWAN
            [
                'nom' => 'MAGASIN CHINOIS',
                'client_id' => $clients['LOWAN']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 750000,
                'nombre_agents' => 3,
                'commentaire' => 'Magasin chinois principal'
            ],

            // Sites pour WANG
            [
                'nom' => 'WANG',
                'client_id' => $clients['WANG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 250000,
                'nombre_agents' => 1,
                'commentaire' => 'Résidence Wang'
            ],

            // Sites pour Interprètes
            [
                'nom' => 'INTERPRETE MODIBO',
                'client_id' => $clients['Modibo']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site interprète Modibo'
            ],
            [
                'nom' => 'INTERPRETE KONE',
                'client_id' => $clients['KONE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site interprète Kone'
            ],
            [
                'nom' => 'INTERPRETE DAOUDA',
                'client_id' => $clients['Daouda']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1800000,
                'nombre_agents' => 6,
                'commentaire' => 'Site interprète Daouda'
            ],

            // Sites pour WANG HAIDONG
            [
                'nom' => 'WANG HAIDONG 1',
                'client_id' => $clients['WANG HAIDONG']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1800000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Wang Haidong 1'
            ],
            [
                'nom' => 'WANG HAIDONG 2 (MAISON)',
                'client_id' => $clients['WANG HAIDONG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 250000,
                'nombre_agents' => 1,
                'commentaire' => 'Résidence Wang Haidong'
            ],

            // Sites pour EBOLO
            [
                'nom' => 'EBOLO MAISON',
                'client_id' => $clients['EBOLO']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 250000,
                'nombre_agents' => 1,
                'commentaire' => 'Résidence Ebolo'
            ],

            // Sites pour WAGUE
            [
                'nom' => 'WAGUE MAISON',
                'client_id' => $clients['WAGUE']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 250000,
                'nombre_agents' => 1,
                'commentaire' => 'Résidence Wague'
            ],

            // Sites pour ZHENG
            [
                'nom' => 'ZHENG 1',
                'client_id' => $clients['ZHENG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Zheng 1'
            ],
            [
                'nom' => 'ZHENG 2',
                'client_id' => $clients['ZHENG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Zheng 2'
            ],

            // Sites pour ZHANG VEN ZHANG
            [
                'nom' => 'ZHANG VEN ZHANG 1',
                'client_id' => $clients['ZHANG VEN ZHANG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Zhang Ven Zhang 1'
            ],
            [
                'nom' => 'ZHANG VEN ZHANG 2',
                'client_id' => $clients['ZHANG VEN ZHANG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Zhang Ven Zhang 2'
            ],

            // Sites pour OWANG
            [
                'nom' => 'OWANG',
                'client_id' => $clients['OWANG']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 750000,
                'nombre_agents' => 3,
                'commentaire' => 'Site Owang'
            ],

            // Sites pour LY
            [
                'nom' => 'LY',
                'client_id' => $clients['LY']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Ly'
            ],

            // Sites pour SYMPACO
            [
                'nom' => 'SYMPACO 1',
                'client_id' => $clients['SYMPACO']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Sympaco 1'
            ],
            [
                'nom' => 'SYMPACO 2',
                'client_id' => $clients['SYMPACO']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 500000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Sympaco 2'
            ],
            [
                'nom' => 'AMI SYMPACO',
                'client_id' => $clients['SYMPACO']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 500000,
                'nombre_agents' => 2,
                'commentaire' => 'Ami Sympaco'
            ],

            // Sites pour KODIO
            [
                'nom' => 'KODIO / ALY',
                'client_id' => $clients['KODIO']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1000000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Kodio/Aly'
            ],

            // Sites pour GODE
            [
                'nom' => 'GODE 2 /BOBO DIAWARA',
                'client_id' => $clients['GODE']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1200000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Gode Bobo Diawara'
            ],

            // Sites pour AMI APAO
            [
                'nom' => 'AMI APAO',
                'client_id' => $clients['AMI APAO']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2400000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Ami APAO'],           // Sites pour PIN
            [
                'nom' => 'PIN 1',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 350000,
                'montant_total' => 3500000,
                'nombre_agents' => 10,
                'commentaire' => 'Site Pin 1 - Principal'
            ],
            [
                'nom' => 'PIN 2',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 350000,
                'montant_total' => 1750000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Pin 2'
            ],
            [
                'nom' => 'PIN 3',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 350000,
                'montant_total' => 1750000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Pin 3'
            ],

            // Sites pour HUANG WEN JUN
            [
                'nom' => 'HUANG WEN JUN 1',
                'client_id' => $clients['HUANG WEN JUN']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Huang Wen Jun 1'
            ],
            [
                'nom' => 'HUANG WEN JUN 2',
                'client_id' => $clients['HUANG WEN JUN']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Huang Wen Jun 2'
            ],

            // Sites supplémentaires pour divers clients
            [
                'nom' => 'BATA ET FARO',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 300000,
                'nombre_agents' => 1,
                'commentaire' => 'Site Bata et Faro'
            ],
            [
                'nom' => 'OUSMANE (OZO)',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 350000,
                'montant_total' => 2800000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Ousmane OZO'
            ],
            [
                'nom' => 'FISTON DIABATE (INTERPRETE KONATTE)',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 250000,
                'montant_total' => 1500000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Fiston Diabate'
            ],
            [
                'nom' => 'XIAO LIZI',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 330000,
                'montant_total' => 660000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Xiao Lizi'
            ],
            [
                'nom' => 'DIALLO',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1500000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Diallo'
            ],
            [
                'nom' => 'SOUGOUNA',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1200000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Sougouna'
            ],

            // Sites pour SISSOKO (derniers sites pour atteindre 50)
            [
                'nom' => 'SISSOKO 1',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1800000,
                'nombre_agents' => 6,
                'commentaire' => 'Site Sissoko 1'
            ],
            [
                'nom' => 'SISSOKO 2',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1500000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Sissoko 2'
            ],
            [
                'nom' => 'SISSOKO 5',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1500000,
                'nombre_agents' => 5,
                'commentaire' => 'Site Sissoko 5'
            ],
            [
                'nom' => 'SISSOKO 6',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 600000,
                'nombre_agents' => 2,
                'commentaire' => 'Site Sissoko 6'
            ],
            [
                'nom' => 'SISSOKO 7',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2400000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Sissoko 7'
            ],
            [
                'nom' => 'SISSOKO 8',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 2400000,
                'nombre_agents' => 8,
                'commentaire' => 'Site Sissoko 8'
            ],
            [
                'nom' => 'SISSOKO 9',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1200000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Sissoko 9'
            ],
            [
                'nom' => 'SISSOKO 10',
                'client_id' => $clients['PIN']->id,
                'montant_par_agent' => 300000,
                'montant_total' => 1200000,
                'nombre_agents' => 4,
                'commentaire' => 'Site Sissoko 10'
            ],
        ];

        foreach ($sites as $siteData) {
            Site::create($siteData);
        }

        $this->command->info('50 sites ont été créés avec succès !');
        $this->command->info('Total sites créés: ' . count($sites));
    }
}
