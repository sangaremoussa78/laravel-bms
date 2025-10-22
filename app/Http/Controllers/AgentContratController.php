<?php

namespace App\Http\Controllers;

use App\Models\AgentContrat;
use App\Models\Contrat;
use App\Models\Agent;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AgentContratController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);
        $search = $request->get('search', '');
        $contratId = $request->get('contrat_id', '');
        $annee = $request->get('annee', '');

        $query = AgentContrat::with(['contrat.client', 'agent'])
            ->latest();

        // Appliquer les filtres
        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->whereHas('agent', function($agentQuery) use ($search) {
                    $agentQuery->where('nom_complet', 'like', '%'.$search.'%');
                })->orWhereHas('contrat', function($contratQuery) use ($search) {
                    $contratQuery->where('numero_contrat', 'like', '%'.$search.'%')
                                ->orWhereHas('client', function($clientQuery) use ($search) {
                                    $clientQuery->where('entreprise', 'like', '%'.$search.'%')
                                               ->orWhere('nom', 'like', '%'.$search.'%');
                                });
                });
            });
        }

        if (!empty($contratId)) {
            $query->where('contrat_id', $contratId);
        }

        if (!empty($annee)) {
            $query->where('annee', $annee);
        }

        $agentContrats = $query->paginate($perPage);

        return Inertia::render('admin/agent-contrats/agent-contrats', [
            'agentContrats' => $agentContrats,
            'contrats' => Contrat::with('client')->get(),
            'agents' => Agent::actifs()->get(),
            'filters' => [
                'perPage' => (int) $perPage,
                'search' => $search,
                'contrat_id' => $contratId,
                'annee' => $annee
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'contrat_id' => 'required|exists:contrats,id',
            'agent_id' => 'required|exists:agents,id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'montant_total' => 'required|numeric|min:0',
            'annee' => 'required|integer|min:2020|max:2030'
        ], [
            'contrat_id.required' => 'Le contrat est obligatoire.',
            'contrat_id.exists' => 'Le contrat sélectionné est invalide.',
            'agent_id.required' => 'L\'agent est obligatoire.',
            'agent_id.exists' => 'L\'agent sélectionné est invalide.',
            'date_debut.required' => 'La date de début est obligatoire.',
            'date_debut.date' => 'La date de début doit être une date valide.',
            'date_fin.required' => 'La date de fin est obligatoire.',
            'date_fin.date' => 'La date de fin doit être une date valide.',
            'date_fin.after' => 'La date de fin doit être postérieure à la date de début.',
            'montant_total.required' => 'Le montant est obligatoire.',
            'montant_total.numeric' => 'Le montant doit être un nombre.',
            'montant_total.min' => 'Le montant doit être supérieur à 0.',
            'annee.required' => 'L\'année est obligatoire.',
            'annee.integer' => 'L\'année doit être un nombre entier.',
            'annee.min' => 'L\'année doit être au moins 2020.',
            'annee.max' => 'L\'année ne peut pas dépasser 2030.',
        ]);

        // Vérifier que l'agent n'est pas déjà assigné à ce contrat pour cette année
        $existing = AgentContrat::where('contrat_id', $validated['contrat_id'])
            ->where('agent_id', $validated['agent_id'])
            ->where('annee', $validated['annee'])
            ->first();

        if ($existing) {
            return back()->withErrors([
                'agent_id' => 'Cet agent est déjà assigné à ce contrat pour cette année.'
            ]);
        }

        // Vérifier que la somme des montants ne dépasse pas le montant_total du contrat
        $contrat = Contrat::find($validated['contrat_id']);
        $montantTotalAttribue = AgentContrat::where('contrat_id', $validated['contrat_id'])
            ->where('annee', $validated['annee'])
            ->sum('montant_total');

        $nouveauMontantTotal = $montantTotalAttribue + $validated['montant_total'];

        if ($nouveauMontantTotal > $contrat->montant_total) {
            $montantRestant = $contrat->montant_total - $montantTotalAttribue;
            return back()->withErrors([
                'montant_total' => "Le montant dépasse le budget restant du contrat. Montant restant: " . number_format($montantRestant, 2) . " FCFA"
            ]);
        }

        AgentContrat::create($validated);

        return redirect()->route('admin.agent-contrats.index')
            ->with('success', 'Assignation agent-contrat créée avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AgentContrat $agentContrat)
    {
        $rules = [
            'contrat_id' => 'required|exists:contrats,id',
            'agent_id' => 'required|exists:agents,id',
            'date_debut' => 'required|date',
            'date_fin' => 'required|date|after:date_debut',
            'montant_total' => 'required|numeric|min:0',
            'annee' => 'required|integer|min:2020|max:2030'
        ];

        $messages = [
            'contrat_id.required' => 'Le contrat est obligatoire.',
            'contrat_id.exists' => 'Le contrat sélectionné est invalide.',
            'agent_id.required' => 'L\'agent est obligatoire.',
            'agent_id.exists' => 'L\'agent sélectionné est invalide.',
            'date_debut.required' => 'La date de début est obligatoire.',
            'date_debut.date' => 'La date de début doit être une date valide.',
            'date_fin.required' => 'La date de fin est obligatoire.',
            'date_fin.date' => 'La date de fin doit être une date valide.',
            'date_fin.after' => 'La date de fin doit être postérieure à la date de début.',
            'montant_total.required' => 'Le montant est obligatoire.',
            'montant_total.numeric' => 'Le montant doit être un nombre.',
            'montant_total.min' => 'Le montant doit être supérieur à 0.',
            'annee.required' => 'L\'année est obligatoire.',
            'annee.integer' => 'L\'année doit être un nombre entier.',
            'annee.min' => 'L\'année doit être au moins 2020.',
            'annee.max' => 'L\'année ne peut pas dépasser 2030.',
        ];

        $validated = $request->validate($rules, $messages);

        // Vérifier que l'agent n'est pas déjà assigné à ce contrat pour cette année (exclure l'enregistrement actuel)
        $existing = AgentContrat::where('contrat_id', $validated['contrat_id'])
            ->where('agent_id', $validated['agent_id'])
            ->where('annee', $validated['annee'])
            ->where('id', '!=', $agentContrat->id)
            ->first();

        if ($existing) {
            return back()->withErrors([
                'agent_id' => 'Cet agent est déjà assigné à ce contrat pour cette année.'
            ]);
        }

        // Vérifier que la somme des montants ne dépasse pas le montant_total du contrat
        $contrat = Contrat::find($validated['contrat_id']);
        $montantTotalAttribue = AgentContrat::where('contrat_id', $validated['contrat_id'])
            ->where('annee', $validated['annee'])
            ->sum('montant_total');

        // Soustraire l'ancien montant de l'enregistrement en cours de modification
        $montantTotalSansAncien = $montantTotalAttribue - $agentContrat->montant_total;
        $nouveauMontantTotal = $montantTotalSansAncien + $validated['montant_total'];

        if ($nouveauMontantTotal > $contrat->montant_total) {
            $montantRestant = $contrat->montant_total - $montantTotalSansAncien;
            return back()->withErrors([
                'montant_total' => "Le montant dépasse le budget restant du contrat. Montant restant: " . number_format($montantRestant, 2) . " FCFA"
            ]);
        }

        $agentContrat->update($validated);

        return redirect()->route('admin.agent-contrats.index')
            ->with('success', 'Assignation agent-contrat modifiée avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AgentContrat $agentContrat)
    {
        $agentContrat->delete();

        return redirect()->route('admin.agent-contrats.index')
            ->with('success', 'Assignation agent-contrat supprimée avec succès.');
    }

    /**
     * Récupérer les informations d'un contrat
     */
    public function getContratInfo($contratId)
    {
        $contrat = Contrat::with(['client', 'agentContrats'])->find($contratId);

        if (!$contrat) {
            return response()->json(['error' => 'Contrat non trouvé'], 404);
        }

        // Calculer le montant total déjà assigné
        $montantTotalAssigné = $contrat->agentContrats->sum('montant_total');

        // Calculer le montant restant
        $montantRestant = $contrat->montant_total - $montantTotalAssigné;

        return response()->json([
            'contrat' => [
                'id' => $contrat->id,
                'numero_contrat' => $contrat->numero_contrat,
                'montant_total' => (float) $contrat->montant_total,
                'client' => [
                    'entreprise' => $contrat->client->entreprise,
                    'nom' => $contrat->client->nom
                ]
            ],
            'montant_total_assigné' => (float) $montantTotalAssigné,
            'montant_total_restant' => (float) $montantRestant
        ]);
    }
}
