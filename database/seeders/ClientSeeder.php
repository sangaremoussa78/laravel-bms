<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Client;
use Illuminate\Support\Facades\Hash;

class ClientSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $clients = [
            [
                'nom' => 'Alassane SYLLA',
                'titre' => 'Propriétaire',
                'entreprise' => 'Alassane SYLLA Entreprise',
                'secteur' => 'Immobilier',
                'username' => 'alassane.sylla',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'LAHOUICHIE',
                'titre' => 'Directeur',
                'entreprise' => 'LAHOUICHIE Group',
                'secteur' => 'Construction',
                'username' => 'lahouichie',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'Lamine KONATE',
                'titre' => 'Manager',
                'entreprise' => 'JIN HI Entreprise',
                'secteur' => 'Commerce',
                'username' => 'lamine.konate',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'LYKE',
                'titre' => 'Propriétaire',
                'entreprise' => 'LYKE Business',
                'secteur' => 'Services',
                'username' => 'lyke',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'ZHOU FENG',
                'titre' => 'Directeur',
                'entreprise' => 'ZHOU FENG Company',
                'secteur' => 'Import-Export',
                'username' => 'zhou.feng',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'SAM JUL',
                'titre' => 'Gérant',
                'entreprise' => 'SAM JUL Enterprise',
                'secteur' => 'Commerce',
                'username' => 'sam.jul',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'ZHANG JUL',
                'titre' => 'Propriétaire',
                'entreprise' => 'ZHANG JUL Business',
                'secteur' => 'Résidentiel',
                'username' => 'zhang.jul',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'LOWAN',
                'titre' => 'Gérant',
                'entreprise' => 'Magasin Chinois',
                'secteur' => 'Commerce de détail',
                'username' => 'lowan',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'WANG',
                'titre' => 'Propriétaire',
                'entreprise' => 'WANG Residence',
                'secteur' => 'Résidentiel',
                'username' => 'wang',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'Modibo',
                'titre' => 'Interprète',
                'entreprise' => 'Services d\'Interprétariat',
                'secteur' => 'Services linguistiques',
                'username' => 'modibo',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'KONE',
                'titre' => 'Interprète',
                'entreprise' => 'KONE Services',
                'secteur' => 'Services linguistiques',
                'username' => 'kone',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'Daouda',
                'titre' => 'Interprète',
                'entreprise' => 'Daouda Services',
                'secteur' => 'Services linguistiques',
                'username' => 'daouda',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'WANG HAIDONG',
                'titre' => 'Propriétaire',
                'entreprise' => 'WANG HAIDONG Business',
                'secteur' => 'Divers',
                'username' => 'wang.haidong',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'EBOLO',
                'titre' => 'Propriétaire',
                'entreprise' => 'EBOLO Residence',
                'secteur' => 'Résidentiel',
                'username' => 'ebolo',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'WAGUE',
                'titre' => 'Propriétaire',
                'entreprise' => 'WAGUE Maison',
                'secteur' => 'Résidentiel',
                'username' => 'wague',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'ZHENG',
                'titre' => 'Directeur',
                'entreprise' => 'ZHENG Company',
                'secteur' => 'Commerce',
                'username' => 'zheng',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'ZHANG VEN ZHANG',
                'titre' => 'Propriétaire',
                'entreprise' => 'ZHANG VEN ZHANG Enterprise',
                'secteur' => 'Construction',
                'username' => 'zhang.ven',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'OWANG',
                'titre' => 'Gérant',
                'entreprise' => 'OWANG Business',
                'secteur' => 'Commerce',
                'username' => 'owang',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'LY',
                'titre' => 'Propriétaire',
                'entreprise' => 'LY Enterprise',
                'secteur' => 'Services',
                'username' => 'ly',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'SYMPACO',
                'titre' => 'Directeur',
                'entreprise' => 'SYMPACO Group',
                'secteur' => 'Industrie',
                'username' => 'sympaco',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'KODIO',
                'titre' => 'Propriétaire',
                'entreprise' => 'KODIO Business',
                'secteur' => 'Commerce',
                'username' => 'kodio',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'GODE',
                'titre' => 'Manager',
                'entreprise' => 'GODE Services',
                'secteur' => 'Services',
                'username' => 'gode',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'AMI APAO',
                'titre' => 'Propriétaire',
                'entreprise' => 'AMI APAO Enterprise',
                'secteur' => 'Construction',
                'username' => 'ami.apao',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'PIN',
                'titre' => 'Directeur',
                'entreprise' => 'PIN Company',
                'secteur' => 'Industrie',
                'username' => 'pin',
                'password' => Hash::make('password123'),
            ],
            [
                'nom' => 'HUANG WEN JUN',
                'titre' => 'Propriétaire',
                'entreprise' => 'HUANG WEN JUN Business',
                'secteur' => 'Commerce',
                'username' => 'huang.wenjun',
                'password' => Hash::make('password123'),
            ]
        ];

        foreach ($clients as $clientData) {
            Client::create($clientData);
        }

        $this->command->info('25 clients ont été créés avec succès !');
        $this->command->info('Tous les clients ont le mot de passe: password123');
    }
}
