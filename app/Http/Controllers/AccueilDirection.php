<?php
// app/Http/Controllers/DirectionController.php

namespace App\Http\Controllers;

use App\Models\DirectionMembre;
use App\Models\Footer;
use Inertia\Inertia;

class AccueilDirection extends Controller
{
    public function index()
    {
        // Récupérer les membres actifs triés par ordre d'affichage
        $directionMembres = DirectionMembre::where('est_actif', true)
            ->get();

        $footer = Footer::first();

        return Inertia::render('direction', [ // Assurez-vous que le nom correspond
            'directionMembres' => $directionMembres,
            'footerData' => $footer,
            'meta' => [
                'title' => 'Bata Multi Service - Direction & Leadership',
                'description' => 'Découvrez notre équipe de direction expérimentée chez Bata Multi Service.',
            ],
        ]);
    }
}
