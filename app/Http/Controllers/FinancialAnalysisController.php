<?php
// app/Http/Controllers/FinancialAnalysisController.php

namespace App\Http\Controllers;

use App\Models\Contrat;
use App\Models\Paiement;
use App\Models\Agent;
use App\Models\Client;
use App\Models\Site;
use App\Models\AgentContrat;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class FinancialAnalysisController extends Controller
{
    public function dashboard()
    {
        // KPIs Principaux
        $kpis = $this->calculateKPIs();

        // Données pour les graphiques
        $revenueParMois = $this->getRevenueTrend();
        $revenueParClient = $this->getRevenueByClient();
        $performanceAgents = $this->getAgentPerformance();

        return Inertia::render('admin/analyses-financieres/dashboard', [
            'kpis' => $kpis,
            'revenueParMois' => $revenueParMois,
            'revenueParClient' => $revenueParClient,
            'performanceAgents' => $performanceAgents,
        ]);
    }

    private function calculateKPIs()
    {
        // Revenue total des contrats actifs
        $revenueTotal = Contrat::where('statut', 'actif')
            ->sum('montant_total');

        // Revenue mensuel moyen (basé sur les paiements effectués)
        $revenueMensuel = Paiement::where('statut', 'effectue')
            ->whereYear('date_paiement', now()->year)
            ->avg('montant_total');

        // Paiements en retard (en attente avec date dépassée)
        $paiementsEnRetard = Paiement::where('statut', 'en_attente')
            ->where('date_paiement', '<', now()->subDays(30))
            ->count();

        // Créance clients (paiements en attente)
        $creanceClient = Paiement::where('statut', 'en_attente')
            ->sum('montant_total');

        // Calcul de la croissance du revenue (comparaison avec l'année dernière)
        $revenueCetteAnnee = Paiement::where('statut', 'effectue')
            ->whereYear('date_paiement', now()->year)
            ->sum('montant_total');

        $revenueAnneeDerniere = Paiement::where('statut', 'effectue')
            ->whereYear('date_paiement', now()->subYear()->year)
            ->sum('montant_total');

        $croissanceRevenue = $revenueAnneeDerniere > 0 ?
            (($revenueCetteAnnee - $revenueAnneeDerniere) / $revenueAnneeDerniere) * 100 : 0;

        // Marge brute estimée (revenue - coûts agents)
        $coutAgents = Agent::sum('salaire') * 12;
        $margeBrute = $revenueTotal > 0 ? (($revenueTotal - $coutAgents) / $revenueTotal) * 100 : 0;

        return [
            'revenueTotal' => (float) $revenueTotal,
            'revenueMensuelMoyen' => (float) $revenueMensuel,
            'croissanceRevenue' => (float) round($croissanceRevenue, 1),
            'margeBrute' => (float) round($margeBrute, 1),
            'tauxConversion' => 72.5, // À calculer avec leads si disponible
            'paiementsEnRetard' => $paiementsEnRetard,
            'creanceClient' => (float) $creanceClient,
        ];
    }

    private function getRevenueTrend()
    {
        return Paiement::selectRaw('YEAR(date_paiement) as annee, MONTH(date_paiement) as mois, SUM(montant_total) as revenue, COUNT(*) as nombre_paiements')
            ->where('statut', 'effectue')
            ->whereYear('date_paiement', now()->year)
            ->groupByRaw('YEAR(date_paiement), MONTH(date_paiement)')
            ->orderByRaw('YEAR(date_paiement), MONTH(date_paiement)')
            ->get()
            ->map(function ($item, $index) {
                // Calcul de la croissance par rapport au mois précédent
                $croissance = 0;
                if ($index > 0) {
                    $moisPrecedent = Paiement::where('statut', 'effectue')
                        ->whereYear('date_paiement', $item->annee)
                        ->whereMonth('date_paiement', $item->mois - 1)
                        ->sum('montant_total');

                    if ($moisPrecedent > 0) {
                        $croissance = (($item->revenue - $moisPrecedent) / $moisPrecedent) * 100;
                    }
                }

                return [
                    'mois' => $this->getMonthName($item->mois) . ' ' . $item->annee,
                    'revenue' => (float) $item->revenue,
                    'croissance' => (float) round($croissance, 1)
                ];
            });
    }

    private function getRevenueByClient()
    {
        return Paiement::with('client')
            ->select('client_id', DB::raw('SUM(montant_total) as revenue_total'))
            ->where('statut', 'effectue')
            ->groupBy('client_id')
            ->get()
            ->map(function ($paiement) {
                $totalRevenue = Paiement::where('statut', 'effectue')->sum('montant_total');
                return [
                    'client' => $paiement->client->nom ?? 'Client Inconnu',
                    'revenue' => (float) $paiement->revenue_total,
                    'part' => $totalRevenue > 0 ? ($paiement->revenue_total / $totalRevenue) * 100 : 0
                ];
            })
            ->sortByDesc('revenue')
            ->take(10)
            ->values();
    }

    private function getAgentPerformance()
    {
        return Agent::with(['agentContrats.paiements'])
            ->get()
            ->map(function ($agent) {
                // Revenue généré par l'agent via ses contrats
                $revenue = $agent->agentContrats->flatMap(function ($agentContrat) {
                    return $agentContrat->paiements->where('statut', 'effectue');
                })->sum('montant_total');

                // Coût annuel de l'agent
                $cout = $agent->salaire * 12;

                return [
                    'agent' => $agent->nom_complet,
                    'revenue' => (float) $revenue,
                    'cout' => (float) $cout,
                    'marge' => (float) ($revenue - $cout),
                    'rentabilite' => $cout > 0 ? ($revenue / $cout) * 100 : 0
                ];
            })
            ->sortByDesc('marge')
            ->take(15)
            ->values();
    }

    private function getMonthName($monthNumber)
    {
        $months = [
            1 => 'Jan', 2 => 'Fév', 3 => 'Mar', 4 => 'Avr',
            5 => 'Mai', 6 => 'Juin', 7 => 'Juil', 8 => 'Aoû',
            9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Déc'
        ];

        return $months[$monthNumber] ?? 'Inconnu';
    }

    public function performanceClients()
    {
        $clients = Client::with(['contrats.paiements', 'contrats.agentContrats.agent'])
            ->get()
            ->map(function ($client) {
                $paiements = $client->contrats->flatMap->paiements;
                $revenueTotal = $paiements->where('statut', 'effectue')->sum('montant_total');

                $nbContrats = $client->contrats->count();
                $nbPaiements = $paiements->where('statut', 'effectue')->count();
                $moyenneContrat = $nbContrats > 0 ? $revenueTotal / $nbContrats : 0;

                // Agents associés aux contrats du client
                $agents = $client->contrats->flatMap(function ($contrat) {
                    return $contrat->agentContrats->map(function ($agentContrat) {
                        return $agentContrat->agent->nom_complet ?? 'Agent Inconnu';
                    });
                })->unique()->values();

                return [
                    'client' => $client->nom,
                    'entreprise' => $client->entreprise,
                    'revenueTotal' => (float) $revenueTotal,
                    'nbContrats' => $nbContrats,
                    'nbPaiements' => $nbPaiements,
                    'moyenneContrat' => (float) $moyenneContrat,
                    'agents' => $agents->toArray(),
                ];
            });

        $revenueGlobal = $clients->sum('revenueTotal');

        $clients = $clients->map(function ($item) use ($revenueGlobal) {
            $item['part'] = $revenueGlobal > 0 ? ($item['revenueTotal'] / $revenueGlobal) * 100 : 0;
            return $item;
        })->sortByDesc('revenueTotal')->values();

        return Inertia::render('admin/analyses-financieres/clients', [
            'clients' => $clients,
            'revenueGlobal' => (float) $revenueGlobal,
        ]);
    }

    public function rentabiliteSites()
    {
        $sites = Site::with(['agents.agentContrats.paiements'])
            ->get()
            ->map(function ($site) {
                // Revenue généré par les agents du site
                $revenue = $site->agents->flatMap(function ($agent) {
                    return $agent->agentContrats->flatMap->paiements->where('statut', 'effectue');
                })->sum('montant_total');

                // Coût estimé : salaire des agents + 10% maintenance
                $coutAgents = $site->agents->sum('salaire') * 12;
                $coutMaintenance = $revenue * 0.10;
                $coutTotal = $coutAgents + $coutMaintenance;

                $marge = $revenue - $coutTotal;
                $rentabilite = $coutTotal > 0 ? ($marge / $coutTotal) * 100 : 0;

                return [
                    'site' => $site->nom,
                    'revenue' => (float) $revenue,
                    'cout' => (float) $coutTotal,
                    'marge' => (float) $marge,
                    'rentabilite' => (float) $rentabilite,
                    'nbAgents' => $site->agents->count(),
                ];
            });

        $totalRevenue = $sites->sum('revenue');

        $sites = $sites->map(function ($s) use ($totalRevenue) {
            $s['part'] = $totalRevenue > 0 ? ($s['revenue'] / $totalRevenue) * 100 : 0;
            return $s;
        })->sortByDesc('marge')->values();

        return Inertia::render('admin/analyses-financieres/sites', [
            'sites' => $sites,
            'totalRevenue' => (float) $totalRevenue,
        ]);
    }

    public function analysePaiements()
    {
        $paiements = Paiement::with(['client', 'contrat', 'agentContrat.agent'])
            ->select('id', 'client_id', 'contrat_id', 'agent_contrat_id', 'montant_total', 'statut', 'date_paiement')
            ->get();

        $totalEncaisse = $paiements->where('statut', 'effectue')->sum('montant_total');
        $totalAttente = $paiements->where('statut', 'en_attente')->sum('montant_total');
        $totalRetard = $paiements->where('statut', 'retard')->sum('montant_total');

        // Tendance mensuelle (12 derniers mois)
        $paiementsMensuels = Paiement::select(
            DB::raw('DATE_FORMAT(date_paiement, "%Y-%m") as mois'),
            DB::raw('SUM(montant_total) as total'),
            DB::raw('COUNT(*) as nombre')
        )
            ->where('date_paiement', '>=', Carbon::now()->subMonths(12))
            ->where('statut', 'effectue')
            ->groupBy('mois')
            ->orderBy('mois')
            ->get();

        // Répartition par statut
        $statuts = [
            ['Statut', 'Montant'],
            ['Effectués', (float) $totalEncaisse],
            ['En attente', (float) $totalAttente],
            ['En retard', (float) $totalRetard],
        ];

        // Retard moyen (en jours) pour les paiements en retard
        $paiementsRetard = $paiements->where('statut', 'retard');
        $delaiMoyen = $paiementsRetard->isNotEmpty() ?
            $paiementsRetard->avg(function ($p) {
                return Carbon::parse($p->date_paiement)->diffInDays(now(), false);
            }) : 0;

        // Top clients par paiements effectués
        $topClients = $paiements->where('statut', 'effectue')
            ->groupBy('client_id')
            ->map(function ($grp, $clientId) {
                $client = $grp->first()->client;
                return [
                    'client' => $client->nom ?? 'Client Inconnu',
                    'entreprise' => $client->entreprise ?? 'N/A',
                    'montant' => (float) $grp->sum('montant_total'),
                    'nombre_paiements' => $grp->count()
                ];
            })
            ->sortByDesc('montant')
            ->take(5)
            ->values();

        // Répartition par mode de paiement
        $modesPaiement = $paiements->where('statut', 'effectue')
            ->groupBy('mode_paiement')
            ->map(function ($grp, $mode) {
                return [
                    'mode' => $mode ?: 'Non spécifié',
                    'montant' => (float) $grp->sum('montant_total'),
                    'pourcentage' => $totalEncaisse > 0 ? ($grp->sum('montant_total') / $totalEncaisse) * 100 : 0
                ];
            })
            ->sortByDesc('montant')
            ->values();

        return Inertia::render('admin/analyses-financieres/paiements', [
            'statuts' => $statuts,
            'paiementsMensuels' => $paiementsMensuels,
            'totalEncaisse' => (float) $totalEncaisse,
            'totalAttente' => (float) $totalAttente,
            'totalRetard' => (float) $totalRetard,
            'delaiMoyen' => (float) round($delaiMoyen, 1),
            'topClients' => $topClients,
            'modesPaiement' => $modesPaiement,
        ]);
    }

    public function previsionsFinancieres()
    {
        // Récupération des paiements effectués sur les 12 derniers mois
        $revenusMensuels = Paiement::select(
            DB::raw('DATE_FORMAT(date_paiement, "%Y-%m") as mois'),
            DB::raw('SUM(montant_total) as total'),
            DB::raw('COUNT(*) as nombre_paiements')
        )
            ->where('statut', 'effectue')
            ->where('date_paiement', '>=', Carbon::now()->subMonths(12))
            ->groupBy('mois')
            ->orderBy('mois')
            ->get();

        $labels = $revenusMensuels->pluck('mois')->toArray();
        $values = $revenusMensuels->pluck('total')->toArray();

        // Calcul du taux de croissance moyen mensuel
        $growthRates = [];
        for ($i = 1; $i < count($values); $i++) {
            $prev = $values[$i - 1] ?: 1;
            $growthRates[] = ($values[$i] - $values[$i - 1]) / $prev;
        }
        $growthRateAvg = count($growthRates) ? collect($growthRates)->avg() : 0.05;

        // Génération des prévisions pour les 6 prochains mois
        $lastValue = end($values) ?: 0;
        $forecast = [];
        $months = [];
        for ($i = 1; $i <= 6; $i++) {
            $nextMonth = Carbon::now()->addMonths($i)->format('Y-m');
            $lastValue = $lastValue * (1 + $growthRateAvg);
            $forecast[] = round($lastValue, 2);
            $months[] = $nextMonth;
        }

        // Données sites les plus rentables pour les prévisions
        $sites = Site::with(['agents.agentContrats.paiements'])
            ->get()
            ->map(function ($site) {
                $revenu = $site->agents->flatMap(function ($agent) {
                    return $agent->agentContrats->flatMap->paiements
                        ->where('statut', 'effectue')
                        ->where('date_paiement', '>=', Carbon::now()->subMonths(6));
                })->sum('montant_total');

                return [
                    'site' => $site->nom,
                    'revenu' => (float) $revenu,
                    'nbAgents' => $site->agents->count(),
                ];
            })
            ->sortByDesc('revenu')
            ->take(5)
            ->values();

        // Contrats à venir (pour les 6 prochains mois)
        $contratsFuturs = Contrat::where('date_debut', '>=', now())
            ->where('date_debut', '<=', now()->addMonths(6))
            ->with('client')
            ->get()
            ->map(function ($contrat) {
                return [
                    'numero' => $contrat->numero_contrat,
                    'client' => $contrat->client->nom,
                    'montant' => (float) $contrat->montant_total,
                    'date_debut' => $contrat->date_debut->format('Y-m-d'),
                ];
            });

        return Inertia::render('admin/analyses-financieres/previsions', [
            'historique' => $revenusMensuels,
            'forecast' => $forecast,
            'months' => $months,
            'growthRate' => round($growthRateAvg * 100, 2),
            'topSites' => $sites,
            'contratsFuturs' => $contratsFuturs,
        ]);
    }
}
