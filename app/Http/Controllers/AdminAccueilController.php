<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Contrat;
use App\Models\Paiement;
use App\Models\Agent;
use App\Models\Client;
use App\Models\Site;
use App\Models\AgentContrat;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Collection;

class AdminAccueilController extends Controller
{
    /**
     * Affiche le tableau de bord administrateur
     */
    public function admin()
    {
        try {
            return Inertia::render('dashboard', $this->getDashboardData());
        } catch (\Exception $e) {
            \Log::error('Erreur Dashboard: ' . $e->getMessage());
            return Inertia::render('dashboard', $this->getDefaultDashboardData());
        }
    }

    /**
     * Récupère toutes les données pour le dashboard
     */
    private function getDashboardData(): array
    {
        return [
            'stats' => $this->getStats(),
            'paiementsParStatut' => $this->getPaiementsParStatut(),
            'contratsParStatut' => $this->getContratsParStatut(),
            'revenusMensuels' => $this->getRevenusMensuels(),
            'topAgents' => $this->getTopAgents(),
            'modesPaiement' => $this->getModesPaiement(),
            'derniersPaiements' => $this->getDerniersPaiements(),
        ];
    }

    /**
     * Récupère les statistiques principales
     */
    private function getStats(): array
    {
        /** @var int $totalContrats */
        $totalContrats = Contrat::query()->count();
        /** @var int $totalAgents */
        $totalAgents = Agent::query()->count();
        /** @var int $totalClients */
        $totalClients = Client::query()->count();
        /** @var int $totalSites */
        $totalSites = Site::query()->count();
        /** @var float $revenuTotal */
        $revenuTotal = Paiement::query()->where('statut', 'effectue')->sum('montant_total');
        /** @var int $paiementsEnAttente */
        $paiementsEnAttente = Paiement::query()->where('statut', 'en_attente')->count();
        /** @var int $contratsActifs */
        $contratsActifs = Contrat::query()->where('statut', 'actif')->count();

        return [
            'totalContrats' => $totalContrats,
            'totalAgents' => $totalAgents,
            'totalClients' => $totalClients,
            'totalSites' => $totalSites,
            'revenuTotal' => (float) $revenuTotal,
            'paiementsEnAttente' => $paiementsEnAttente,
            'contratsActifs' => $contratsActifs,
        ];
    }

    /**
     * Récupère la répartition des paiements par statut
     */
    private function getPaiementsParStatut(): array
    {
        try {
            /** @var Collection $paiements */
            $paiements = Paiement::query()
                ->select('statut', DB::raw('COUNT(*) as count'))
                ->groupBy('statut')
                ->get();

            return $paiements->pluck('count', 'statut')->toArray();
        } catch (\Exception $e) {
            \Log::error('Erreur getPaiementsParStatut: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère la répartition des contrats par statut
     */
    private function getContratsParStatut(): array
    {
        try {
            /** @var Collection $contrats */
            $contrats = Contrat::query()
                ->select('statut', DB::raw('COUNT(*) as count'))
                ->groupBy('statut')
                ->get();

            return $contrats->pluck('count', 'statut')->toArray();
        } catch (\Exception $e) {
            \Log::error('Erreur getContratsParStatut: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère les revenus mensuels des 12 derniers mois
     */
    private function getRevenusMensuels(): array
    {
        $revenus = [];

        for ($i = 11; $i >= 0; $i--) {
            $date = now()->subMonths($i);

            /** @var float $total */
            $total = Paiement::query()
                ->where('statut', 'effectue')
                ->whereYear('date_paiement', $date->year)
                ->whereMonth('date_paiement', $date->month)
                ->sum('montant_total');

            $revenus[] = [
                'annee' => $date->year,
                'mois' => $date->month,
                'total' => $total ?: 0,
                'mois_nom' => $date->translatedFormat('M Y')
            ];
        }

        return $revenus;
    }

    /**
     * Récupère le top 5 des agents par revenus
     */
    private function getTopAgents(): array
    {
        try {
            /** @var Collection $agents */
            $agents = Agent::query()
                ->select('agents.id', 'agents.nom', 'agents.prenom')
                ->join('agent_contrats', 'agents.id', '=', 'agent_contrats.agent_id')
                ->join('paiements', 'agent_contrats.id', '=', 'paiements.agent_contrat_id')
                ->where('paiements.statut', 'effectue')
                ->selectRaw('SUM(paiements.montant_total) as revenu_total')
                ->groupBy('agents.id', 'agents.nom', 'agents.prenom')
                ->orderBy('revenu_total', 'DESC')
                ->limit(5)
                ->get();

            return $agents->toArray();
        } catch (\Exception $e) {
            \Log::error('Erreur getTopAgents: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère la répartition des modes de paiement
     */
    private function getModesPaiement(): array
    {
        try {
            /** @var Collection $modes */
            $modes = Paiement::query()
                ->select('mode_paiement', DB::raw('COUNT(*) as count'))
                ->groupBy('mode_paiement')
                ->get();

            return $modes->pluck('count', 'mode_paiement')->toArray();
        } catch (\Exception $e) {
            \Log::error('Erreur getModesPaiement: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère les 10 derniers paiements
     */
    private function getDerniersPaiements(): array
    {
        try {
            /** @var Collection $paiements */
            $paiements = Paiement::query()
                ->with(['contrat', 'agentContrat.agent'])
                ->orderBy('date_paiement', 'DESC')
                ->limit(10)
                ->get();

            return $paiements->toArray();
        } catch (\Exception $e) {
            \Log::error('Erreur getDerniersPaiements: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Données par défaut en cas d'erreur
     */
    private function getDefaultDashboardData(): array
    {
        $defaultRevenus = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $defaultRevenus[] = [
                'annee' => $date->year,
                'mois' => $date->month,
                'total' => 0,
                'mois_nom' => $date->translatedFormat('M Y')
            ];
        }

        return [
            'stats' => [
                'totalContrats' => 0,
                'totalAgents' => 0,
                'totalClients' => 0,
                'totalSites' => 0,
                'revenuTotal' => 0,
                'paiementsEnAttente' => 0,
                'contratsActifs' => 0,
            ],
            'paiementsParStatut' => [],
            'contratsParStatut' => [],
            'revenusMensuels' => $defaultRevenus,
            'topAgents' => [],
            'modesPaiement' => [],
            'derniersPaiements' => [],
        ];
    }
}
