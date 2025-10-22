<?php

namespace App\Http\Controllers;

use App\Models\SecretariatInformation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SecretariatInformationController extends Controller
{
    /**
     * Display the informations form.
     */
    public function index()
    {
        $informations = SecretariatInformation::getInformations();

        return Inertia::render('admin/secretariats/secretariat-informations', [
            'informations' => $informations
        ]);
    }

    /**
     * Store or update the informations.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'horaires' => 'required|array|min:1',
            'horaires.*.jour' => 'required|string|max:50',
            'horaires.*.heures' => 'required|string|max:100',
            'horaires.*.est_ferme' => 'boolean',
            'adresse' => 'required|string|max:255',
            'localisation_bureau' => 'required|string|max:255',
            'informations_complementaires' => 'nullable|string',
            'email_contact' => 'required|email|max:255',
            'telephone_contact' => 'required|string|max:20',
        ], [
            'horaires.required' => 'Au moins un horaire est requis.',
            'horaires.*.jour.required' => 'Le jour est obligatoire pour chaque horaire.',
            'horaires.*.heures.required' => 'Les heures sont obligatoires pour chaque horaire.',
            'adresse.required' => 'L\'adresse est obligatoire.',
            'localisation_bureau.required' => 'La localisation du bureau est obligatoire.',
            'email_contact.required' => 'L\'email de contact est obligatoire.',
            'email_contact.email' => 'L\'email doit être valide.',
            'telephone_contact.required' => 'Le téléphone de contact est obligatoire.',
        ]);

        // Récupérer l'entrée existante ou créer une nouvelle
        $informations = SecretariatInformation::first();

        if ($informations) {
            $informations->update($validated);
        } else {
            $informations = SecretariatInformation::create($validated);
        }

        return redirect()->route('admin.secretariat-informations.index')
            ->with('success', 'Informations mises à jour avec succès.');
    }
}
