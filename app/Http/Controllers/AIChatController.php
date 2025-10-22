<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenAI\Laravel\Facades\OpenAI;
use App\Models\Contrat;
use App\Models\Paiement;
use App\Models\Agent;
use App\Models\Client;
use App\Models\Site;
use App\Models\AgentContrat;

class AIChatController extends Controller
{
       public function ask(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'question' => 'required|string|max:1000'
            ]);

            // Pour tester, retournez une réponse simple
            return response()->json([
                'success' => true,
                'answer' => "Je suis l'assistant IA. Votre question : '{$request->question}' a été reçue. Fonctionnalité en développement.",
                'question' => $request->question
            ]);

        } catch (\Exception $e) {
            \Log::error('Erreur AIChatController: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'error' => 'Erreur interne du serveur',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    private function getSystemPrompt(): string
    {
        return "Tu es un assistant expert pour une entreprise de sécurité.
        Tu aides les gestionnaires à analyser leurs données sur les contrats, agents, paiements et clients.
        Réponds en français de manière claire et concise.
        Utilise les données fournies pour donner des réponses précises.
        Si tu n'as pas assez d'informations, suggère des analyses complémentaires.";
    }

    private function buildPrompt(string $question, array $context): string
    {
        return "Question: {$question}

Données disponibles:

STATISTIQUES GÉNÉRALES:
- Contrats: {$context['stats']['total_contrats']} total, {$context['stats']['contrats_actifs']} actifs
- Agents: {$context['stats']['total_agents']}
- Clients: {$context['stats']['total_clients']}
- Sites: {$context['stats']['total_sites']}
- Revenu total: " . number_format($context['stats']['revenu_total'], 2) . " €
- Paiements en attente: {$context['stats']['paiements_attente']}

RÉPARTITION CONTRATS:
" . $this->formatStatut($context['contrats_par_statut']) . "

RÉPARTITION PAIEMENTS:
" . $this->formatStatut($context['paiements_par_statut']) . "

TOP AGENTS:
" . $this->formatTopAgents($context['top_agents']) . "

Réponds à la question en utilisant ces données. Sois précis et utile.";
    }

    private function getDatabaseContext(): array
    {
        return [
            'stats' => [
                'total_contrats' => Contrat::count(),
                'contrats_actifs' => Contrat::where('statut', 'actif')->count(),
                'total_agents' => Agent::count(),
                'total_clients' => Client::count(),
                'total_sites' => Site::count(),
                'revenu_total' => Paiement::where('statut', 'effectue')->sum('montant_total') ?? 0,
                'paiements_attente' => Paiement::where('statut', 'en_attente')->count(),
            ],
            'contrats_par_statut' => Contrat::select('statut', DB::raw('COUNT(*) as count'))
                ->groupBy('statut')
                ->get()
                ->pluck('count', 'statut')
                ->toArray(),
            'paiements_par_statut' => Paiement::select('statut', DB::raw('COUNT(*) as count'))
                ->groupBy('statut')
                ->get()
                ->pluck('count', 'statut')
                ->toArray(),
            'top_agents' => Agent::select('agents.nom', 'agents.prenom', DB::raw('SUM(paiements.montant_total) as revenu_total'))
                ->join('agent_contrats', 'agents.id', '=', 'agent_contrats.agent_id')
                ->join('paiements', 'agent_contrats.id', '=', 'paiements.agent_contrat_id')
                ->where('paiements.statut', 'effectue')
                ->groupBy('agents.id', 'agents.nom', 'agents.prenom')
                ->orderBy('revenu_total', 'DESC')
                ->limit(3)
                ->get()
                ->toArray(),
        ];
    }

    private function formatStatut(array $data): string
    {
        if (empty($data)) return "Aucune donnée";

        $formatted = [];
        foreach ($data as $statut => $count) {
            $formatted[] = "- " . ucfirst($statut) . ": {$count}";
        }
        return implode("\n", $formatted);
    }

    private function formatTopAgents(array $agents): string
    {
        if (empty($agents)) return "Aucun agent avec revenus";

        $formatted = [];
        foreach ($agents as $agent) {
            $formatted[] = "- {$agent['prenom']} {$agent['nom']}: " . number_format($agent['revenu_total'], 2) . " €";
        }
        return implode("\n", $formatted);
    }
}
