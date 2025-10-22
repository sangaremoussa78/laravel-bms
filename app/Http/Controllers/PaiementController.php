<?php

namespace App\Http\Controllers;

use App\Exports\PaiementsDetailExport;
use App\Exports\PaiementsMensuelsExport;
use App\Models\Paiement;
use App\Models\AgentContrat;
use App\Models\Client;
use App\Models\Agent;
use App\Models\Contrat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Exports\PaiementsExport;
use Maatwebsite\Excel\Facades\Excel;

class PaiementController extends Controller
{
    /**
     * Display a listing of the resource.
     */
public function index(Request $request)
{
    $perPage = $request->get('perPage', 10);
    $search = $request->get('search', '');
    $agentId = $request->get('agent_id', '');
    $annee = $request->get('annee', '');
    $mois = $request->get('mois', '');
    $statut = $request->get('statut', '');

    // Requête pour grouper par agent, mois et année
    $query = AgentContrat::select([
            'agent_contrats.id',
            'agent_contrats.agent_id',
            'agent_contrats.contrat_id',
            'agent_contrats.montant_total',
            'paiements.mois',
            'paiements.annee'
        ])
        ->selectRaw('COALESCE(SUM(paiements.montant_total), 0) as total_paye')
        ->selectRaw('MAX(paiements.date_paiement) as derniere_date_paiement')
        ->selectRaw('GROUP_CONCAT(DISTINCT paiements.mode_paiement) as modes_paiement')
        ->selectRaw('GROUP_CONCAT(DISTINCT paiements.type_paiement) as types_paiement')
        ->selectRaw('MAX(paiements.statut) as statut')
        ->leftJoin('paiements', function($join) {
            $join->on('agent_contrats.id', '=', 'paiements.agent_contrat_id')
                 ->where('paiements.statut', 'effectue');
        })
        ->with([
            'agent:id,nom_complet,specialite',
            'contrat:id,numero_contrat,client_id',
            'contrat.client:id,entreprise,nom,titre'
        ])
        ->groupBy('agent_contrats.id', 'agent_contrats.agent_id', 'agent_contrats.contrat_id',
                 'agent_contrats.montant_total', 'paiements.mois', 'paiements.annee')
        ->havingRaw('total_paye > 0 OR ? = ""', [$search]) // Inclure tous les agents si pas de recherche
        ->orderBy('derniere_date_paiement', 'desc')
        ->orderBy('agent_contrats.agent_id')
        ->orderBy('paiements.annee', 'desc')
        ->orderBy('paiements.mois', 'desc');

    // Appliquer les filtres
    if (!empty($search)) {
        $query->where(function($q) use ($search) {
            $q->whereHas('contrat.client', function($q) use ($search) {
                $q->where('nom', 'like', '%'.$search.'%')
                  ->orWhere('entreprise', 'like', '%'.$search.'%');
            })
            ->orWhereHas('agent', function($q) use ($search) {
                $q->where('nom_complet', 'like', '%'.$search.'%');
            })
            ->orWhereHas('contrat', function($q) use ($search) {
                $q->where('numero_contrat', 'like', '%'.$search.'%');
            });
        });
    }

    if (!empty($agentId)) {
        $query->where('agent_contrats.agent_id', $agentId);
    }

    if (!empty($annee)) {
        $query->where('paiements.annee', $annee);
    }

    if (!empty($mois)) {
        $query->where('paiements.mois', $mois);
    }

    if (!empty($statut)) {
        // Pour le statut, on vérifie si le montant payé correspond au statut demandé
        if ($statut === 'complet') {
            $query->havingRaw('total_paye >= agent_contrats.montant_total');
        } elseif ($statut === 'partiel') {
            $query->havingRaw('total_paye > 0 AND total_paye < agent_contrats.montant_total');
        } elseif ($statut === 'impaye') {
            $query->havingRaw('total_paye = 0');
        }
    }

    $paiementsGroupes = $query->paginate($perPage);

    // Formater les résultats pour inclure les données nécessaires
    $paiementsFormatted = $paiementsGroupes->getCollection()->map(function($item) {
        $moisNom = $item->mois ? \Carbon\Carbon::create()->month($item->mois)->locale('fr')->monthName : 'N/A';

        return [
            'id' => $item->id . '_' . $item->mois . '_' . $item->annee, // ID unique pour la ligne
            'agent_contrat_id' => $item->id,
            'agent_id' => $item->agent_id,
            'contrat_id' => $item->contrat_id,
            'mois' => $item->mois,
            'mois_nom' => $moisNom,
            'annee' => $item->annee,
            'montant_total_contrat' => $item->montant_total,
            'montant_total_paye' => (float) $item->total_paye,
            'reste_a_payer' => max(0, $item->montant_total - $item->total_paye),
            'derniere_date_paiement' => $item->derniere_date_paiement,
            'modes_paiement' => $item->modes_paiement ? explode(',', $item->modes_paiement) : [],
            'types_paiement' => $item->types_paiement ? explode(',', $item->types_paiement) : [],
            'statut' => $item->total_paye >= $item->montant_total ? 'complet' :
                       ($item->total_paye > 0 ? 'partiel' : 'impaye'),
            'agent' => $item->agent,
            'contrat' => $item->contrat,
            'client' => $item->contrat->client,
            'pourcentage_paye' => $item->montant_total > 0 ? round(($item->total_paye / $item->montant_total) * 100, 2) : 0,
        ];
    });

    // Remplacer la collection paginée par la collection formatée
    $paiementsGroupes->setCollection($paiementsFormatted);

    // Obtenir les années et mois disponibles pour les filtres
    $anneesDisponibles = Paiement::distinct()->pluck('annee')->filter()->sortDesc();
    $moisDisponibles = [
        ['value' => 1, 'label' => 'Janvier'],
        ['value' => 2, 'label' => 'Février'],
        ['value' => 3, 'label' => 'Mars'],
        ['value' => 4, 'label' => 'Avril'],
        ['value' => 5, 'label' => 'Mai'],
        ['value' => 6, 'label' => 'Juin'],
        ['value' => 7, 'label' => 'Juillet'],
        ['value' => 8, 'label' => 'Août'],
        ['value' => 9, 'label' => 'Septembre'],
        ['value' => 10, 'label' => 'Octobre'],
        ['value' => 11, 'label' => 'Novembre'],
        ['value' => 12, 'label' => 'Décembre'],
    ];

    return Inertia::render('admin/paiements/paiements', [
        'paiements' => $paiementsGroupes,
        'agentContrats' => AgentContrat::with(['contrat.client', 'agent'])->get(),
        'clients' => Client::all(),
        'agents' => Agent::actifs()->get(),
        'annees' => $anneesDisponibles,
        'mois' => $moisDisponibles,
        'filters' => [
            'perPage' => (int) $perPage,
            'search' => $search,
            'agent_id' => $agentId,
            'annee' => $annee,
            'mois' => $mois,
            'statut' => $statut
        ]
    ]);
}
// Dans votre PaiementController.php
public function getPaiementsDetails(Request $request)
{
    $request->validate([
        'agent_contrat_id' => 'required|integer',
        'mois' => 'required|integer',
        'annee' => 'required|integer'
    ]);

    $paiements = Paiement::where('agent_contrat_id', $request->agent_contrat_id)
        ->where('mois', $request->mois)
        ->where('annee', $request->annee)
        ->orderBy('date_paiement', 'desc')
        ->get();

    return response()->json([
        'paiements' => $paiements
    ]);
}
public function export(Request $request)
{
    try {
        $filters = [
            'search' => $request->get('search', ''),
            'agent_contrat_id' => $request->get('agent_contrat_id', ''),
            'annee' => $request->get('annee', ''),
            'statut' => $request->get('statut', ''),
        ];

        $filename = 'rapport_paiements_' . date('Y-m-d_His') . '.xlsx';

        \Log::info('Export Excel demandé avec filtres:', $filters);

        // Utilisez le bon export selon votre besoin
        return Excel::download(new \App\Exports\PaiementsExport($filters), $filename);
        // Ou si vous voulez utiliser agent_contrat :
        // return Excel::download(new \App\Exports\PaiementsAgentContratExport($filters), $filename);

    } catch (\Exception $e) {
        \Log::error('Erreur lors de l\'export Excel: ' . $e->getMessage());
        \Log::error($e->getTraceAsString());

        return back()->with('error', 'Erreur lors de l\'export: ' . $e->getMessage());
    }
}
public function exportDetail(Request $request)
{
    try {
        $filters = [
            'search' => $request->get('search', ''),
            'agent_contrat_id' => $request->get('agent_contrat_id', ''),
            'annee' => $request->get('annee', ''),
            'statut' => $request->get('statut', ''),
        ];

        $filename = 'rapport_detaille_paiements_' . date('Y-m-d_His') . '.xlsx';

        return Excel::download(new PaiementsDetailExport($filters), $filename);

    } catch (\Exception $e) {
        \Log::error('Erreur lors de l\'export détaillé Excel: ' . $e->getMessage());
        \Log::error($e->getTraceAsString());

        return back()->with('error', 'Erreur lors de l\'export détaillé: ' . $e->getMessage());
    }
}
    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('admin/paiements/create', [
            'agentContrats' => AgentContrat::with(['contrat.client', 'agent'])->get(),
            'clients' => Client::all(),
            'agents' => Agent::actifs()->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'agent_contrat_id' => 'required|exists:agent_contrats,id',
            'montant_total' => 'required|numeric|min:0',
            'type_paiement' => 'required|in:complet,partiel',
            'date_paiement' => 'required|date',
            'mode_paiement' => 'required|string|max:255',
            'annee' => 'required|integer|min:2020|max:2030',
            'statut' => 'required|in:effectue,en_attente,annule',
            'notes' => 'nullable|string|max:1000'
        ], [
            'agent_contrat_id.required' => 'L\'assignation agent-contrat est obligatoire.',
            'agent_contrat_id.exists' => 'L\'assignation sélectionnée est invalide.',
            'montant_total.required' => 'Le montant est obligatoire.',
            'montant_total.numeric' => 'Le montant doit être un nombre.',
            'montant_total.min' => 'Le montant doit être supérieur à 0.',
            'type_paiement.required' => 'Le type de paiement est obligatoire.',
            'type_paiement.in' => 'Le type de paiement sélectionné est invalide.',
            'date_paiement.required' => 'La date de paiement est obligatoire.',
            'date_paiement.date' => 'La date de paiement doit être une date valide.',
            'mode_paiement.required' => 'Le mode de paiement est obligatoire.',
            'annee.required' => 'L\'année est obligatoire.',
            'annee.integer' => 'L\'année doit être un nombre entier.',
            'annee.min' => 'L\'année doit être au moins 2020.',
            'annee.max' => 'L\'année ne peut pas dépasser 2030.',
            'statut.required' => 'Le statut est obligatoire.',
            'statut.in' => 'Le statut sélectionné est invalide.',
        ]);

        // Récupérer l'agent_contrat pour avoir le client_id et agent_id
        $agentContrat = AgentContrat::with('contrat.client')->find($validated['agent_contrat_id']);

        if (!$agentContrat) {
            return back()->withErrors([
                'agent_contrat_id' => 'Assignation agent-contrat non trouvée.'
            ]);
        }

        // Ajouter client_id et agent_id automatiquement
        $validated['client_id'] = $agentContrat->contrat->client_id;
        $validated['agent_id'] = $agentContrat->agent_id;

        // Calculer le montant total déjà payé pour cet agent_contrat
        $montantTotalPaye = Paiement::where('agent_contrat_id', $validated['agent_contrat_id'])
            ->where('statut', 'effectue')
            ->sum('montant_total');

        // Calculer le montant restant
        $montantRestant = $agentContrat->montant_total - $montantTotalPaye;

        // Vérifications selon le statut
        if ($validated['statut'] === 'effectue') {
            // Pour un paiement effectué, vérifier qu'on ne dépasse pas le montant total du contrat
            $nouveauTotal = $montantTotalPaye + $validated['montant_total'];

            if ($nouveauTotal > $agentContrat->montant_total) {
                $montantMaxAutorise = $agentContrat->montant_total - $montantTotalPaye;
                return back()->withErrors([
                    'montant_total' => "Le montant dépasse le montant maximum autorisé. Montant maximum: " . number_format($montantMaxAutorise, 2) . " FCFA"
                ]);
            }

            // Si c'est un paiement "complet", vérifier qu'il couvre exactement le montant restant
            if ($validated['type_paiement'] === 'complet') {
                if ($validated['montant_total'] != $montantRestant) {
                    return back()->withErrors([
                        'montant_total' => "Pour un paiement complet, le montant doit être exactement égal au montant restant: " . number_format($montantRestant, 2) . " FCFA"
                    ]);
                }
            }
        } else {
            // Pour les statuts "en_attente" ou "annule", vérifier quand même qu'on ne dépasse pas le montant total
            // mais permettre de créer le paiement même si le montant dépasse (car pas encore effectué)
            $nouveauTotalPotentiel = $montantTotalPaye + $validated['montant_total'];

            if ($nouveauTotalPotentiel > $agentContrat->montant_total) {
                $montantMaxAutorise = $agentContrat->montant_total - $montantTotalPaye;
                return back()->withErrors([
                    'montant_total' => "Attention: si ce paiement est marqué comme effectué plus tard, il dépassera le montant maximum autorisé. Montant maximum autorisé: " . number_format($montantMaxAutorise, 2) . " FCFA"
                ])->with('warning', 'Ce paiement est en attente mais dépasserait le montant total si il était effectué.');
            }

            // Vérification spécifique pour les paiements complets en attente
            if ($validated['type_paiement'] === 'complet' && $validated['montant_total'] != $montantRestant) {
                return back()->withErrors([
                    'montant_total' => "Pour un paiement complet, le montant doit être exactement égal au montant restant: " . number_format($montantRestant, 2) . " FCFA"
                ]);
            }
        }

        // Vérification supplémentaire: le montant ne doit pas être supérieur au montant total du contrat
        if ($validated['montant_total'] > $agentContrat->montant_total) {
            return back()->withErrors([
                'montant_total' => "Le montant ne peut pas dépasser le montant total du contrat: " . number_format($agentContrat->montant_total, 2) . " FCFA"
            ]);
        }

        Paiement::create($validated);

        return redirect()->route('admin.paiements.index')
            ->with('success', 'Paiement créé avec succès.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Paiement $paiement)
    {
        $paiement->load([
            'agentContrat.contrat.client',
            'client',
            'agent'
        ]);

        return Inertia::render('admin/paiements/edit', [
            'paiement' => $paiement,
            'agentContrats' => AgentContrat::with(['contrat.client', 'agent'])->get(),
            'clients' => Client::all(),
            'agents' => Agent::actifs()->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Paiement $paiement)
    {
        $rules = [
            'agent_contrat_id' => 'required|exists:agent_contrats,id',
            'montant_total' => 'required|numeric|min:0',
            'type_paiement' => 'required|in:complet,partiel',
            'date_paiement' => 'required|date',
            'mode_paiement' => 'required|string|max:255',
            'annee' => 'required|integer|min:2020|max:2030',
            'statut' => 'required|in:effectue,en_attente,annule',
            'notes' => 'nullable|string|max:1000'
        ];

        $messages = [
            'agent_contrat_id.required' => 'L\'assignation agent-contrat est obligatoire.',
            'agent_contrat_id.exists' => 'L\'assignation sélectionnée est invalide.',
            'montant_total.required' => 'Le montant est obligatoire.',
            'montant_total.numeric' => 'Le montant doit être un nombre.',
            'montant_total.min' => 'Le montant doit être supérieur à 0.',
            'type_paiement.required' => 'Le type de paiement est obligatoire.',
            'type_paiement.in' => 'Le type de paiement sélectionné est invalide.',
            'date_paiement.required' => 'La date de paiement est obligatoire.',
            'date_paiement.date' => 'La date de paiement doit être une date valide.',
            'mode_paiement.required' => 'Le mode de paiement est obligatoire.',
            'annee.required' => 'L\'année est obligatoire.',
            'annee.integer' => 'L\'année doit être un nombre entier.',
            'annee.min' => 'L\'année doit être au moins 2020.',
            'annee.max' => 'L\'année ne peut pas dépasser 2030.',
            'statut.required' => 'Le statut est obligatoire.',
            'statut.in' => 'Le statut sélectionné est invalide.',
        ];

        $validated = $request->validate($rules, $messages);

        // Récupérer l'agent_contrat pour avoir le client_id et agent_id
        $agentContrat = AgentContrat::with('contrat.client')->find($validated['agent_contrat_id']);

        if (!$agentContrat) {
            return back()->withErrors([
                'agent_contrat_id' => 'Assignation agent-contrat non trouvée.'
            ]);
        }

        // Ajouter client_id et agent_id automatiquement
        $validated['client_id'] = $agentContrat->contrat->client_id;
        $validated['agent_id'] = $agentContrat->agent_id;

        // Calculer le montant total payé sans l'ancien montant de ce paiement
        $montantTotalPayeSansAncien = Paiement::where('agent_contrat_id', $validated['agent_contrat_id'])
            ->where('id', '!=', $paiement->id)
            ->where('statut', 'effectue')
            ->sum('montant_total');

        // Calculer le montant restant sans l'ancien paiement
        $montantRestantSansAncien = $agentContrat->montant_total - $montantTotalPayeSansAncien;

        // Vérifications selon le statut
        if ($validated['statut'] === 'effectue') {
            // Pour un paiement effectué, vérifier qu'on ne dépasse pas le montant total du contrat
            $nouveauTotal = $montantTotalPayeSansAncien + $validated['montant_total'];

            if ($nouveauTotal > $agentContrat->montant_total) {
                $montantMaxAutorise = $agentContrat->montant_total - $montantTotalPayeSansAncien;
                return back()->withErrors([
                    'montant_total' => "Le montant dépasse le montant maximum autorisé. Montant maximum: " . number_format($montantMaxAutorise, 2) . " FCFA"
                ]);
            }

            // Si c'est un paiement "complet", vérifier qu'il couvre exactement le montant restant
            if ($validated['type_paiement'] === 'complet') {
                if ($validated['montant_total'] != $montantRestantSansAncien) {
                    return back()->withErrors([
                        'montant_total' => "Pour un paiement complet, le montant doit être exactement égal au montant restant: " . number_format($montantRestantSansAncien, 2) . " FCFA"
                    ]);
                }
            }
        } else {
            // Pour les statuts "en_attente" ou "annule", vérifier quand même qu'on ne dépasse pas le montant total
            // mais permettre de modifier le paiement même si le montant dépasse (car pas encore effectué)
            $nouveauTotalPotentiel = $montantTotalPayeSansAncien + $validated['montant_total'];

            if ($nouveauTotalPotentiel > $agentContrat->montant_total) {
                $montantMaxAutorise = $agentContrat->montant_total - $montantTotalPayeSansAncien;
                return back()->withErrors([
                    'montant_total' => "Attention: si ce paiement est marqué comme effectué plus tard, il dépassera le montant maximum autorisé. Montant maximum autorisé: " . number_format($montantMaxAutorise, 2) . " FCFA"
                ])->with('warning', 'Ce paiement est en attente mais dépasserait le montant total si il était effectué.');
            }

            // Vérification spécifique pour les paiements complets en attente
            if ($validated['type_paiement'] === 'complet' && $validated['montant_total'] != $montantRestantSansAncien) {
                return back()->withErrors([
                    'montant_total' => "Pour un paiement complet, le montant doit être exactement égal au montant restant: " . number_format($montantRestantSansAncien, 2) . " FCFA"
                ]);
            }
        }

        // Vérification supplémentaire: le montant ne doit pas être supérieur au montant total du contrat
        if ($validated['montant_total'] > $agentContrat->montant_total) {
            return back()->withErrors([
                'montant_total' => "Le montant ne peut pas dépasser le montant total du contrat: " . number_format($agentContrat->montant_total, 2) . " FCFA"
            ]);
        }

        $paiement->update($validated);

        return redirect()->route('admin.paiements.index')
            ->with('success', 'Paiement modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Paiement $paiement)
    {
        $paiement->delete();

        return redirect()->route('admin.paiements.index')
            ->with('success', 'Paiement supprimé avec succès.');
    }

    /**
     * Récupérer les informations d'un agent_contrat
     */
    public function getAgentContratInfo($agentContratId)
    {
        $agentContrat = AgentContrat::with(['contrat.client', 'agent'])->find($agentContratId);

        if (!$agentContrat) {
            return response()->json(['error' => 'Assignation agent-contrat non trouvée'], 404);
        }

        $montantTotalPaye = Paiement::where('agent_contrat_id', $agentContratId)
            ->where('statut', 'effectue')
            ->sum('montant_total');

        $montantRestant = $agentContrat->montant_total - $montantTotalPaye;

        return response()->json([
            'agent_contrat' => $agentContrat,
            'montant_total_paye' => $montantTotalPaye,
            'montant_restant' => $montantRestant,
            'paiements' => Paiement::where('agent_contrat_id', $agentContratId)
                ->where('statut', 'effectue')
                ->orderBy('date_paiement', 'desc')
                ->get()
        ]);
    }
public function exportGrouped(Request $request)
{
    try {
        $filters = [
            'search' => $request->get('search', ''),
            'agent_id' => $request->get('agent_id', ''),
            'annee' => $request->get('annee', ''),
            'mois' => $request->get('mois', ''),
            'statut' => $request->get('statut', ''),
        ];

        $filename = 'rapport_paiements_groupes_' . date('Y-m-d_His') . '.xlsx';

        return Excel::download(new \App\Exports\PaiementsGroupesExport($filters), $filename);

    } catch (\Exception $e) {
        \Log::error('Erreur lors de l\'export groupé Excel: ' . $e->getMessage());
        \Log::error($e->getTraceAsString());

        return back()->with('error', 'Erreur lors de l\'export: ' . $e->getMessage());
    }
}
}
