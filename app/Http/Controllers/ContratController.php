<?php

namespace App\Http\Controllers;

use App\Models\Contrat;
use App\Models\Client;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ContratController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);
        $search = $request->get('search', '');
        $statut = $request->get('statut', '');

        $query = Contrat::with(['client'])
            ->latest();

        // Appliquer les filtres
        if (!empty($search)) {
            $query->search($search);
        }

        if (!empty($statut)) {
            $query->where('statut', $statut);
        }

        $contrats = $query->paginate($perPage);

        // Charger les clients pour le formulaire
        $clients = Client::all();

        return Inertia::render('admin/contrats/contrats', [
            'contrats' => $contrats,
            'clients' => $clients,
            'filters' => [
                'perPage' => (int) $perPage,
                'search' => $search,
                'statut' => $statut
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'numero_contrat' => 'required|string|max:255|unique:contrats',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'montant_total' => 'required|numeric|min:0',
            'description' => 'nullable|string|max:1000',
            'statut' => 'required|in:actif,suspendu,termine'
        ], [
            'client_id.required' => 'Le client est obligatoire.',
            'client_id.exists' => 'Le client sélectionné est invalide.',
            'numero_contrat.required' => 'Le numéro de contrat est obligatoire.',
            'numero_contrat.unique' => 'Ce numéro de contrat est déjà utilisé.',
            'date_debut.required' => 'La date de début est obligatoire.',
            'date_debut.date' => 'La date de début doit être une date valide.',
            'date_fin.required' => 'La date de fin est obligatoire.',
            'date_fin.date' => 'La date de fin doit être une date valide.',
            'date_fin.after' => 'La date de fin doit être postérieure à la date de début.',
            'montant_total.required' => 'Le montant total est obligatoire.',
            'montant_total.numeric' => 'Le montant total doit être un nombre.',
            'montant_total.min' => 'Le montant total doit être supérieur à 0.',
            'statut.required' => 'Le statut est obligatoire.',
            'statut.in' => 'Le statut sélectionné est invalide.',
        ]);

        $contrat = Contrat::create($validated);

        return redirect()->route('admin.contrats.index')
            ->with('success', 'Contrat créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Contrat $contrat)
    {
        $rules = [
            'client_id' => 'required|exists:clients,id',
            'numero_contrat' => 'required|string|max:255|unique:contrats,numero_contrat,' . $contrat->id,
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'montant_total' => 'required|numeric|min:0',
            'description' => 'nullable|string|max:1000',
            'statut' => 'required|in:actif,suspendu,termine'
        ];

        $messages = [
            'client_id.required' => 'Le client est obligatoire.',
            'client_id.exists' => 'Le client sélectionné est invalide.',
            'numero_contrat.required' => 'Le numéro de contrat est obligatoire.',
            'numero_contrat.unique' => 'Ce numéro de contrat est déjà utilisé.',
            'date_debut.required' => 'La date de début est obligatoire.',
            'date_debut.date' => 'La date de début doit être une date valide.',
            'date_fin.required' => 'La date de fin est obligatoire.',
            'date_fin.date' => 'La date de fin doit être une date valide.',
            'date_fin.after' => 'La date de fin doit être postérieure à la date de début.',
            'montant_total.required' => 'Le montant total est obligatoire.',
            'montant_total.numeric' => 'Le montant total doit être un nombre.',
            'montant_total.min' => 'Le montant total doit être supérieur à 0.',
            'statut.required' => 'Le statut est obligatoire.',
            'statut.in' => 'Le statut sélectionné est invalide.',
        ];

        $validated = $request->validate($rules, $messages);

        $contrat->update($validated);

        return redirect()->route('admin.contrats.index')
            ->with('success', 'Contrat modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Contrat $contrat)
    {
        $contrat->delete();

        return redirect()->route('admin.contrats.index')
            ->with('success', 'Contrat supprimé avec succès.');
    }
}
