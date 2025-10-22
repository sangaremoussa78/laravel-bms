<?php

namespace App\Http\Controllers;

use App\Models\Footer;
use Inertia\Inertia;
use App\Models\SecretariatMembre;
use App\Models\SecretariatService;
use App\Models\SecretariatInformation;

class SecretariatController extends Controller
{
    public function index()
    {
        // Récupérer les membres actifs triés par ordre d'affichage
        $membres = SecretariatMembre::get();

        // Récupérer les services actifs triés par ordre d'affichage
        $services = SecretariatService::get();

        // Récupérer les informations du secrétariat
        $informations = SecretariatInformation::get();
          $footer = Footer::first();
//dd($membres);
        return Inertia::render('secretariat', [
            'secretariatMembres' => $membres,
            'secretariatServices' => $services,
            'secretariatInformations' => $informations,
            'footerData'=> $footer
        ]);
    }
}
