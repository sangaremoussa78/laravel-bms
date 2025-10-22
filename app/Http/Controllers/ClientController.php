<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Site;
use App\Models\Contrat;
use App\Models\AgentContrat;
use App\Models\Agent;
use App\Models\Temoignage;
use App\Models\Paiement;
use App\Models\DemandeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Hash;

class ClientController extends Controller
{

      public function loginClient(){
        return Inertia::render("loginClient");
    }

    public function login(Request $request)
{
    $request->validate([
        'username' => 'required|string',
        'password' => 'required|string|min:6',
    ]);

    $credentials = [
        'username' => $request->username,
        'password' => $request->password,
    ];

    // utilise attempt sur le guard "clients"
    if (Auth::guard('clients')->attempt($credentials)) {
        $request->session()->regenerate();
        return redirect()->intended('/client/accueil');
    }

    return back()->withErrors([
        'username' => 'Les identifiants fournis sont incorrects.',
    ])->onlyInput('username');
}
   /* public function accueilClient()
    {
        $client = Auth::guard('clients')->user();

        try {
            $clientData = $this->getClientData($client);
            $sites = Site::where('client_id', $client->id)->get();
            $contrats = Contrat::where('client_id', $client->id)->get();

            // Récupérer tous les agents par client en une seule requête
            $agentClients = AgentContrat::with(['agent', 'contrat.client'])
                ->whereHas('contrat', function($query) use ($contrats) {
                    $query->whereIn('id', $contrats->pluck('id'));
                })
                ->get()
                ->groupBy('contrat.client_id')
                ->map(function($agentContrats, $clientId) {
                    $firstContrat = $agentContrats->first();
                    return [
                        'client_id' => $clientId,
                        'client_nom' => $firstContrat->contrat->client->entreprise,
                        'agents' => $agentContrats->map(function($agentContrat) {
                            return [
                                'agent_id' => $agentContrat->agent_id,
                                'agent_nom' => $agentContrat->agent->nom_complet,
                                'agent_specialite' => $agentContrat->agent->specialite,
                                'agent_telephone' => $agentContrat->agent->telephone ?? 'Non renseigné',
                                'contrat_id' => $agentContrat->contrat_id,
                                'contrat_numero' => $agentContrat->contrat->numero_contrat,
                                'date_debut' => $agentContrat->date_debut,
                                'date_fin' => $agentContrat->date_fin,
                                'montant_total' => $agentContrat->montant_total,
                                'annee' => $agentContrat->annee
                            ];
                        })->toArray()
                    ];
                })
                ->values()
                ->toArray();

            // Extraire tous les agents uniques pour l'affichage
            $agents = collect();
            foreach ($agentClients as $agentClient) {
                foreach ($agentClient['agents'] as $agentData) {
                    $agents->push([
                        'id' => $agentData['agent_id'],
                        'nom_complet' => $agentData['agent_nom'],
                        'specialite' => $agentData['agent_specialite'],
                        'telephone' => $agentData['agent_telephone'],
                        'salaire' => $agentData['montant_total']
                    ]);
                }
            }

            // Données de paiement
            $paiementsAnnee = [
                'totalPaye' => $contrats->sum('montant_paye') ?? 0,
                'montantAnnuel' => $contrats->sum('montant_total') ?? 0,
                'resteAPayer' => ($contrats->sum('montant_total') - $contrats->sum('montant_paye')) ?? 0,
                'paiements' => []
            ];

            // Services demandés
            $servicesDemandes = DemandeService::where('client_id', $client->id)
                ->orderBy('created_at', 'desc')
                ->get();

            return Inertia::render('accueilClient', [
                'client' => $clientData,
                'sites' => $sites,
                'agents' => $agents->unique('id')->values(),
                'servicesDemandes' => $servicesDemandes,
                'paiementsAnnee' => $paiementsAnnee,
            ]);

        } catch (\Exception $e) {
            \Log::error('Erreur accueilClient: '.$e->getMessage());

            return Inertia::render('accueilClient', [
                'client' => $this->getClientData($client),
                'sites' => [],
                'agents' => [],
                'servicesDemandes' => [],
                'paiementsAnnee' => [
                    'totalPaye' => 0,
                    'montantAnnuel' => 0,
                    'resteAPayer' => 0,
                    'paiements' => []
                ],
            ]);
        }
    }*/
    public function accueilClient()
{
    /** @var Client $client */
    $client = Auth::guard('clients')->user();

    try {
        $clientData = $this->getClientData($client);
        $sites = Site::where('client_id', $client->id)->get();
        $contrats = Contrat::where('client_id', $client->id)->get();

        // Récupérer tous les agents par client en une seule requête
        $agentClients = AgentContrat::with(['agent', 'contrat.client'])
            ->whereHas('contrat', function($query) use ($contrats) {
                $query->whereIn('id', $contrats->pluck('id'));
            })
            ->get()
            ->groupBy('contrat.client_id')
            ->map(function($agentContrats, $clientId) {
                $firstContrat = $agentContrats->first();
                return [
                    'client_id' => $clientId,
                    'client_nom' => $firstContrat->contrat->client->entreprise,
                    'agents' => $agentContrats->map(function($agentContrat) {
                        return [
                            'agent_id' => $agentContrat->agent_id,
                            'agent_nom' => $agentContrat->agent->nom_complet,
                            'agent_specialite' => $agentContrat->agent->specialite,
                            'agent_telephone' => $agentContrat->agent->telephone ?? 'Non renseigné',
                            'contrat_id' => $agentContrat->contrat_id,
                            'contrat_numero' => $agentContrat->contrat->numero_contrat,
                            'date_debut' => $agentContrat->date_debut,
                            'date_fin' => $agentContrat->date_fin,
                            'montant_total' => $agentContrat->montant_total,
                            'annee' => $agentContrat->annee
                        ];
                    })->toArray()
                ];
            })
            ->values()
            ->toArray();

        // Extraire tous les agents uniques pour l'affichage
        $agents = collect();
        foreach ($agentClients as $agentClient) {
            foreach ($agentClient['agents'] as $agentData) {
                $agents->push([
                    'id' => $agentData['agent_id'],
                    'nom_complet' => $agentData['agent_nom'],
                    'specialite' => $agentData['agent_specialite'],
                    'telephone' => $agentData['agent_telephone'],
                    'salaire' => $agentData['montant_total']
                ]);
            }
        }

        // NOUVEAU: Récupérer les paiements par agent avec les mois
        $agentsAvecPaiements = [];
        foreach ($agents->unique('id')->values() as $agent) {
            $agentContrat = AgentContrat::where('agent_id', $agent['id'])
                ->whereHas('contrat', function($query) use ($client) {
                    $query->where('client_id', $client->id);
                })
                ->first();

            if ($agentContrat) {
                $situationMensuelle = [];
                $currentYear = now()->year;

                // Pour chaque mois de l'année
                for ($mois = 1; $mois <= 12; $mois++) {
                    $totalPayeMois = Paiement::where('agent_contrat_id', $agentContrat->id)
                        ->where('client_id', $client->id)
                        ->where('annee', $currentYear)
                        ->where('mois', $mois)
                        ->sum('montant_total');

                    $montantMensuel = $agentContrat->montant_total;
                    $resteAPayerMois = max(0, $montantMensuel - $totalPayeMois);

                    $statutPaiement = 'impayé';
                    if ($totalPayeMois >= $montantMensuel) {
                        $statutPaiement = 'payé';
                    } elseif ($totalPayeMois > 0) {
                        $statutPaiement = 'partiel';
                    }

                    $situationMensuelle[] = [
                        'mois' => $mois,
                        'mois_nom' => \Carbon\Carbon::create($currentYear, $mois)->locale('fr')->monthName,
                        'annee' => $currentYear,
                        'montant_mensuel' => (float) $montantMensuel,
                        'montant_paye' => (float) $totalPayeMois,
                        'reste_a_payer' => (float) $resteAPayerMois,
                        'statut' => $statutPaiement,
                        'pourcentage_paye' => $montantMensuel > 0 ? round(($totalPayeMois / $montantMensuel) * 100, 2) : 0,
                        'est_mois_courant' => ($mois == now()->month)
                    ];
                }

                $agentsAvecPaiements[] = [
                    'agent' => $agent,
                    'situation_mensuelle' => $situationMensuelle,
                    'montant_mensuel' => $agentContrat->montant_total
                ];
            }
        }

        // Données de paiement
        $paiementsAnnee = [
            'totalPaye' => $contrats->sum('montant_paye') ?? 0,
            'montantAnnuel' => $contrats->sum('montant_total') ?? 0,
            'resteAPayer' => ($contrats->sum('montant_total') - $contrats->sum('montant_paye')) ?? 0,
            'paiements' => []
        ];

        // Services demandés
        $servicesDemandes = DemandeService::where('client_id', $client->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('accueilClient', [
            'client' => $clientData,
            'sites' => $sites,
            'agents' => $agents->unique('id')->values(),
            'agentsAvecPaiements' => $agentsAvecPaiements, // NOUVEAU
            'servicesDemandes' => $servicesDemandes,
            'paiementsAnnee' => $paiementsAnnee,
        ]);

    } catch (\Exception $e) {
        \Log::error('Erreur accueilClient: '.$e->getMessage());

        return Inertia::render('accueilClient', [
            'client' => $this->getClientData($client),
            'sites' => [],
            'agents' => [],
            'agentsAvecPaiements' => [], // NOUVEAU
            'servicesDemandes' => [],
            'paiementsAnnee' => [
                'totalPaye' => 0,
                'montantAnnuel' => 0,
                'resteAPayer' => 0,
                'paiements' => []
            ],
        ]);
    }
}
    public function storeTemoignage(Request $request)
    {
        try {
            $client = Auth::guard('clients')->user();

            $validated = $request->validate([
                'agentId' => 'required|exists:agents,id',
                'rating' => 'required|integer|min:1|max:5',
                'text' => 'required|string|min:10|max:1000',
                'duree' => 'required|string|max:255',
                'resultats' => 'sometimes|array'
            ]);

            // Vérifier que l'agent appartient bien au client via les contrats
            $agentExists = AgentContrat::where('agent_id', $validated['agentId'])
                ->whereHas('contrat', function($query) use ($client) {
                    $query->where('client_id', $client->id);
                })
                ->exists();

            if (!$agentExists) {
                return response()->json([
                    'error' => 'Cet agent ne fait pas partie de vos agents assignés'
                ], 403);
            }

             $temoignage = Temoignage::create([
        'client_id' => $client->id,
        'agent_id' => $validated['agentId'],
        'rating' => $validated['rating'],
        'commentaire' => $validated['text'],
        'duree_collaboration' => $validated['duree'],
        'resultats' => $validated['resultats'] ?? [],
        'statut' => 'en_attente'
    ]);


        return redirect()->route('client.accueil')
            ->with(['success'=>true, 'message' => 'Témoignage enregistré avec succès et transmis à la direction']);



        } catch (\Exception $e) {
            \Log::error('Erreur dans storeTemoignage: ' . $e->getMessage());
            return response()->json([
                'error' => 'Erreur lors de l\'enregistrement du témoignage'
            ], 500);
        }
    }


public function storePaiement(Request $request)
{
    try {
        $client = Auth::guard('clients')->user();

        $validated = $request->validate([
            'agentId' => 'required|exists:agents,id',
            'montant' => 'required|numeric|min:1',
            'typePaiement' => 'required|in:complet,partiel',
            'datePaiement' => 'required|date',
            'modePaiement' => 'required|in:virement,especes,cheque,mobile'
        ]);

        // Vérifier que l'agent appartient bien au client
        $agentContrat = AgentContrat::where('agent_id', $validated['agentId'])
            ->whereHas('contrat', function($query) use ($client) {
                $query->where('client_id', $client->id);
            })
            ->first();

        if (!$agentContrat) {
            return redirect()->back()->with('error', 'Cet agent ne fait pas partie de vos agents assignés');
        }

        // Calculer l'année et le mois
        $datePaiement = \Carbon\Carbon::parse($validated['datePaiement']);
        $annee = $datePaiement->year;
        $mois = $datePaiement->month;

        // Calculer le total déjà payé pour cet agent POUR CE MOIS
        $totalDejaPayeCeMois = Paiement::where('agent_contrat_id', $agentContrat->id)
            ->where('client_id', $client->id)
            ->where('annee', $annee)
            ->where('mois', $mois)
            ->sum('montant_total');

        $montantMensuel = $agentContrat->montant_total;
        $montantRestantCeMois = $montantMensuel - $totalDejaPayeCeMois;

        // Vérifications spécifiques selon le type de paiement
        if ($validated['typePaiement'] === 'complet') {
            // Pour un paiement complet, le montant doit être exactement égal au montant restant
            if ($validated['montant'] != $montantRestantCeMois) {
                return redirect()->back()->with('error', "Pour un paiement complet, le montant doit être exactement égal au montant restant à payer pour ce mois ({$montantRestantCeMois} FCFA)");
            }
        } else {
            // Pour un paiement partiel
            if ($validated['montant'] > $montantRestantCeMois) {
                return redirect()->back()->with('error', "Le montant saisi ({$validated['montant']} FCFA) dépasse le montant restant à payer pour ce mois ({$montantRestantCeMois} FCFA)");
            }
        }

        // ENREGISTRER LE PAIEMENT
        $paiement = Paiement::create([
            'client_id' => $client->id,
            'agent_contrat_id' => $agentContrat->id,
            'contrat_id' => $agentContrat->contrat_id,
            'montant_total' => $validated['montant'],
            'type_paiement' => $validated['typePaiement'],
            'mode_paiement' => $validated['modePaiement'],
            'date_paiement' => $validated['datePaiement'],
            'mois' => $mois,
            'annee' => $annee,
            'statut' => 'effectue'
        ]);

        // Calculer les nouvelles valeurs après le paiement
        $nouveauTotalPayeCeMois = $totalDejaPayeCeMois + $validated['montant'];
        $nouveauResteAPayer = $montantMensuel - $nouveauTotalPayeCeMois;

        // Déterminer le message de succès
        if ($validated['typePaiement'] === 'complet') {
            $message = "Paiement complet du mois de " . \Carbon\Carbon::create($annee, $mois)->locale('fr')->monthName . " effectué avec succès";
        } else {
            $message = "Paiement partiel de {$validated['montant']} FCFA enregistré pour le mois de " . \Carbon\Carbon::create($annee, $mois)->locale('fr')->monthName;

            if ($nouveauResteAPayer > 0) {
                $message .= ". Reste à payer: {$nouveauResteAPayer} FCFA";
            } else {
                $message .= ". Le mois est maintenant entièrement payé";
            }
        }

        return redirect()->back()->with('success', $message);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return back()->withErrors($e->errors())->withInput();
    } catch (\Exception $e) {
        \Log::error('Erreur dans storePaiement: ' . $e->getMessage());
        return back()->with('error', 'Erreur lors de l\'enregistrement du paiement: ' . $e->getMessage());
    }
}

public function getPaiementsAgent($agentId)
{
    try {
        $client = Auth::guard('clients')->user();

        // Vérifier que l'agent appartient bien au client
        $agentContrat = AgentContrat::where('agent_id', $agentId)
            ->whereHas('contrat', function($query) use ($client) {
                $query->where('client_id', $client->id);
            })
            ->with(['agent', 'contrat'])
            ->first();

        if (!$agentContrat) {
            return response()->json([
                'success' => false,
                'error' => 'Agent non trouvé ou non assigné à votre compte'
            ], 404);
        }

        $anneeActuelle = now()->year;
        $moisActuel = now()->month;

        // NOUVEAU: Calculer la situation pour tous les mois de l'année
        $situationMensuelle = [];
        for ($mois = 1; $mois <= 12; $mois++) {
            $totalPayeMois = Paiement::where('agent_contrat_id', $agentContrat->id)
                ->where('client_id', $client->id)
                ->where('annee', $anneeActuelle)
                ->where('mois', $mois)
                ->sum('montant_total');

            $montantMensuel = $agentContrat->montant_total;
            $resteAPayerMois = max(0, $montantMensuel - $totalPayeMois);

            // Déterminer le statut du paiement mensuel
            $statutPaiement = 'impayé';
            if ($totalPayeMois >= $montantMensuel) {
                $statutPaiement = 'payé';
            } elseif ($totalPayeMois > 0) {
                $statutPaiement = 'partiel';
            }

            $situationMensuelle[] = [
                'mois' => $mois,
                'mois_nom' => \Carbon\Carbon::create($anneeActuelle, $mois)->locale('fr')->monthName,
                'annee' => $anneeActuelle,
                'montant_mensuel' => (float) $montantMensuel,
                'montant_paye' => (float) $totalPayeMois,
                'reste_a_payer' => (float) $resteAPayerMois,
                'statut' => $statutPaiement,
                'pourcentage_paye' => $montantMensuel > 0 ? round(($totalPayeMois / $montantMensuel) * 100, 2) : 0,
                'est_mois_courant' => ($mois == $moisActuel)
            ];
        }

        // Calculs globaux (conservés de l'ancienne version)
        $totalPayeCeMois = Paiement::where('agent_contrat_id', $agentContrat->id)
            ->where('client_id', $client->id)
            ->where('annee', $anneeActuelle)
            ->where('mois', $moisActuel)
            ->sum('montant_total');

        $totalPayeGlobal = Paiement::where('agent_contrat_id', $agentContrat->id)
            ->where('client_id', $client->id)
            ->sum('montant_total');

        $montantMensuel = $agentContrat->montant_total;
        $resteAPayerCeMois = max(0, $montantMensuel - $totalPayeCeMois);

        // NOUVEAU: Calcul du total annuel
        $totalPayeAnnee = Paiement::where('agent_contrat_id', $agentContrat->id)
            ->where('client_id', $client->id)
            ->where('annee', $anneeActuelle)
            ->sum('montant_total');

        $totalAnnuelAttendu = $montantMensuel * 12;
        $totalRestantAnnee = max(0, $totalAnnuelAttendu - $totalPayeAnnee);

        // Historique des paiements (conservé)
        $paiements = Paiement::where('agent_contrat_id', $agentContrat->id)
            ->where('client_id', $client->id)
            ->orderBy('annee', 'desc')
            ->orderBy('mois', 'desc')
            ->orderBy('date_paiement', 'desc')
            ->get(['id', 'montant_total', 'type_paiement', 'mode_paiement', 'date_paiement', 'mois', 'annee', 'statut']);

        $paiementsFormates = $paiements->map(function($paiement) {
            $date = \Carbon\Carbon::create($paiement->annee, $paiement->mois);
            return [
                'id' => $paiement->id,
                'montant_total' => $paiement->montant_total,
                'type_paiement' => $paiement->type_paiement,
                'mode_paiement' => $paiement->mode_paiement,
                'date_paiement' => $paiement->date_paiement,
                'mois' => $paiement->mois,
                'annee' => $paiement->annee,
                'mois_nom' => $date->locale('fr')->monthName,
                'statut' => $paiement->statut
            ];
        });

        return response()->json([
            'success' => true,
            'agent' => [
                'id' => $agentContrat->agent->id,
                'nom_complet' => $agentContrat->agent->nom_complet,
                'specialite' => $agentContrat->agent->specialite
            ],
            // Données du mois courant (conservées pour compatibilité)
            'totalPayeCeMois' => (float) $totalPayeCeMois,
            'totalPayeGlobal' => (float) $totalPayeGlobal,
            'montantMensuel' => (float) $montantMensuel,
            'resteAPayerCeMois' => (float) $resteAPayerCeMois,
            'pourcentagePayeCeMois' => $montantMensuel > 0 ? round(($totalPayeCeMois / $montantMensuel) * 100, 2) : 0,
            'moisActuel' => now()->locale('fr')->monthName,

            // NOUVEAU: Données annuelles
            'situation_annuelle' => [
                'total_paye_annee' => (float) $totalPayeAnnee,
                'total_attendu_annee' => (float) $totalAnnuelAttendu,
                'total_restant_annee' => (float) $totalRestantAnnee,
                'pourcentage_paye_annee' => $totalAnnuelAttendu > 0 ? round(($totalPayeAnnee / $totalAnnuelAttendu) * 100, 2) : 0
            ],

            // NOUVEAU: Situation mensuelle détaillée
            'situation_mensuelle' => $situationMensuelle,

            'contrat' => [
                'numero' => $agentContrat->contrat->numero_contrat,
                'montant_mensuel' => $agentContrat->montant_total
            ],
            'paiements' => $paiementsFormates
        ]);

    } catch (\Exception $e) {
        \Log::error('Erreur dans getPaiementsAgent: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'error' => 'Erreur lors de la récupération des paiements: ' . $e->getMessage()
        ], 500);
    }
}
public function getPaiementsTousAgents()
{
    try {
        $client = Auth::guard('clients')->user();

        // Récupérer tous les agents du client avec leurs contrats
        $agentsContrats = AgentContrat::whereHas('contrat', function($query) use ($client) {
                $query->where('client_id', $client->id);
            })
            ->with(['agent', 'contrat'])
            ->get();

        $agentsAvecPaiements = [];
        $anneeActuelle = now()->year;
        $moisActuel = now()->month;

        foreach ($agentsContrats as $agentContrat) {
            // Calculer les totaux pour chaque agent
            $totalPayeCeMois = Paiement::where('agent_contrat_id', $agentContrat->id)
                ->where('client_id', $client->id)
                ->where('annee', $anneeActuelle)
                ->where('mois', $moisActuel)
                ->sum('montant_total');

            $totalPayeGlobal = Paiement::where('agent_contrat_id', $agentContrat->id)
                ->where('client_id', $client->id)
                ->sum('montant_total');

            // NOUVEAU: Calcul du total payé pour l'année en cours
            $totalPayeAnnee = Paiement::where('agent_contrat_id', $agentContrat->id)
                ->where('client_id', $client->id)
                ->where('annee', $anneeActuelle)
                ->sum('montant_total');

            $montantMensuel = $agentContrat->montant_total;
            $resteAPayerCeMois = max(0, $montantMensuel - $totalPayeCeMois);

            // NOUVEAU: Calcul des totaux annuels
            $totalAnnuelAttendu = $montantMensuel * 12;
            $totalRestantAnnee = max(0, $totalAnnuelAttendu - $totalPayeAnnee);

            // NOUVEAU: Statut global du paiement mensuel
            $statutPaiementMensuel = 'impayé';
            if ($totalPayeCeMois >= $montantMensuel) {
                $statutPaiementMensuel = 'payé';
            } elseif ($totalPayeCeMois > 0) {
                $statutPaiementMensuel = 'partiel';
            }

            $agentsAvecPaiements[] = [
                'agent' => [
                    'id' => $agentContrat->agent->id,
                    'nom_complet' => $agentContrat->agent->nom_complet,
                    'specialite' => $agentContrat->agent->specialite,
                    'telephone' => $agentContrat->agent->telephone,
                ],
                'montant_mensuel' => (float) $montantMensuel,
                // Données du mois courant
                'total_paye_ce_mois' => (float) $totalPayeCeMois,
                'reste_a_payer_ce_mois' => (float) $resteAPayerCeMois,
                'pourcentage_paye_ce_mois' => $montantMensuel > 0 ? round(($totalPayeCeMois / $montantMensuel) * 100, 2) : 0,
                'statut_paiement_mensuel' => $statutPaiementMensuel,

                // NOUVEAU: Données annuelles
                'total_paye_annee' => (float) $totalPayeAnnee,
                'total_attendu_annee' => (float) $totalAnnuelAttendu,
                'total_restant_annee' => (float) $totalRestantAnnee,
                'pourcentage_paye_annee' => $totalAnnuelAttendu > 0 ? round(($totalPayeAnnee / $totalAnnuelAttendu) * 100, 2) : 0,

                'total_paye_global' => (float) $totalPayeGlobal,
                'contrat_numero' => $agentContrat->contrat->numero_contrat
            ];
        }

        return response()->json([
            'success' => true,
            'annee_courante' => $anneeActuelle,
            'mois_courant' => $moisActuel,
            'mois_courant_nom' => now()->locale('fr')->monthName,
            'agents' => $agentsAvecPaiements
        ]);

    } catch (\Exception $e) {
        \Log::error('Erreur dans getPaiementsTousAgents: ' . $e->getMessage());
        return response()->json([
            'success' => false,
            'error' => 'Erreur lors de la récupération des paiements des agents: ' . $e->getMessage()
        ], 500);
    }
}
   public function storeDemandeService(Request $request)
{
    try {
        $client = Auth::guard('clients')->user();

        $validated = $request->validate([
            'type' => 'required|string|max:255',
            'description' => 'required|string|min:10|max:2000',
            'urgence' => 'required|in:faible,normal,urgent,tres_urgent',
            'siteId' => 'nullable|exists:sites,id' // siteId au lieu de site_id
        ]);

        // Vérifier que le site appartient bien au client si fourni
        $siteId = $validated['siteId'] ?? null;

        if ($siteId) {
            $site = Site::where('id', $siteId)
                ->where('client_id', $client->id)
                ->first();

            if (!$site) {
                return response()->json([
                    'error' => 'Ce site ne vous appartient pas'
                ], 403);
            }
        }

        // Créer la demande de service
        $demande = DemandeService::create([
            'client_id' => $client->id,
            'site_id' => $siteId, // Utiliser site_id pour le modèle
            'type' => $validated['type'],
            'description' => $validated['description'],
            'urgence' => $validated['urgence'],
            'statut' => 'en_attente'
        ]);
          return redirect()->route('client.accueil')
            ->with([ 'success' => true,
            'message' => 'Demande de service envoyée avec succès',
           ]);



    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'error' => 'Données invalides',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        \Log::error('Erreur dans storeDemandeService: ' . $e->getMessage());
        return response()->json([
            'error' => 'Erreur lors de l\'envoi de la demande de service'
        ], 500);
    }
}
    public function logout(Request $request)
    {
        Auth::guard('clients')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    private function getClientData(Client $client)
    {
        return [
            'id' => $client->id,
            'nom' => $client->nom,
            'titre' => $client->titre ?? 'Client',
            'entreprise' => $client->entreprise,
            'secteur' => $client->secteur ?? 'Non spécifié',
            'username' => $client->username,
        ];
    }

    ////**************admin clients///// */
     public function index(Request $request)
    {
        try {
            // Récupérer les paramètres de pagination et de recherche
            $perPage = $request->get('perPage', 10);
            $search = $request->get('search', '');

            // Construire la requête avec les scopes
            $query = Client::query();

            // Appliquer la recherche si fournie
            if (!empty($search)) {
                $query->search($search);
            }

            // Paginer les résultats
            $clients = $query->orderBy('created_at', 'desc')
                           ->paginate($perPage)
                           ->withQueryString();

            // Retourner la vue avec les données
            return Inertia::render('admin/clients/clients', [
                'clients' => $clients,
                'filters' => [
                    'search' => $search,
                    'perPage' => $perPage,
                ],
            ]);

        } catch (\Exception $e) {
            \Log::error('Erreur dans ClientController@index: ' . $e->getMessage());

            return Inertia::render('ClientsAdmin', [
                'clients' => Client::paginate($perPage),
                'filters' => [
                    'search' => '',
                    'perPage' => $perPage,
                ],
                'flash' => [
                    'error' => 'Une erreur est survenue lors du chargement des clients.'
                ]
            ]);
        }
    }

    /**
     * Stocker un nouveau client
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'nom' => 'required|string|max:255',
                'titre' => 'required|string|max:255',
                'entreprise' => 'required|string|max:255',
                'secteur' => 'required|string|max:255',
                'username' => 'required|string|max:255|unique:clients,username',
                'password' => 'required|string|min:8|confirmed',
            ]);

            // Créer le client avec le mot de passe hashé
            $client = Client::create([
                'nom' => $validated['nom'],
                'titre' => $validated['titre'],
                'entreprise' => $validated['entreprise'],
                'secteur' => $validated['secteur'],
                'username' => $validated['username'],
                'password' => Hash::make($validated['password']),
            ]);

            return redirect()->route('admin.clients.index')
                ->with('success', 'Client créé avec succès!');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Exception $e) {
            \Log::error('Erreur création client: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Erreur lors de la création du client.')
                ->withInput();
        }
    }

    /**
     * Mettre à jour un client existant
     */
    public function update(Request $request, $id)
    {
        try {
            $client = Client::findOrFail($id);

            $validated = $request->validate([
                'nom' => 'required|string|max:255',
                'titre' => 'required|string|max:255',
                'entreprise' => 'required|string|max:255',
                'secteur' => 'required|string|max:255',
                'username' => 'required|string|max:255|unique:clients,username,' . $client->id,
                'password' => 'nullable|string|min:8|confirmed',
            ]);

            $updateData = [
                'nom' => $validated['nom'],
                'titre' => $validated['titre'],
                'entreprise' => $validated['entreprise'],
                'secteur' => $validated['secteur'],
                'username' => $validated['username'],
            ];

            // Mettre à jour le mot de passe seulement si fourni
            if (!empty($validated['password'])) {
                $updateData['password'] = Hash::make($validated['password']);
            }

            $client->update($updateData);

            return redirect()->route('admin.clients.index')
                ->with('success', 'Client modifié avec succès!');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Exception $e) {
            \Log::error('Erreur modification client: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Erreur lors de la modification du client.')
                ->withInput();
        }
    }

    /**
     * Supprimer un client
     */
    public function destroy($id)
    {
        try {
            $client = Client::findOrFail($id);

            // Vérifier s'il y a des relations avant de supprimer
            if ($client->contrats()->exists()) {
                return redirect()->back()
                    ->with('error', 'Impossible de supprimer ce client car il a des contrats associés.');
            }

            if ($client->testimonials()->exists()) {
                return redirect()->back()
                    ->with('error', 'Impossible de supprimer ce client car il a des témoignages associés.');
            }

            $client->delete();

            return redirect()->route('admin.clients.index')
                ->with('success', 'Client supprimé avec succès!');

        } catch (\Exception $e) {
            \Log::error('Erreur suppression client: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Erreur lors de la suppression du client.');
        }
    }
}
