import { useState } from 'react';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Chart } from "react-google-charts";
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/admin/accueil'
    },
];

interface DashboardData {
    stats: {
        totalContrats: number;
        totalAgents: number;
        totalClients: number;
        totalSites: number;
        revenuTotal: number;
        paiementsEnAttente: number;
        contratsActifs: number;
    };
    paiementsParStatut: Record<string, number>;
    contratsParStatut: Record<string, number>;
    revenusMensuels: Array<{ annee: number; mois: number; total: number; mois_nom?: string }>;
    topAgents: Array<{ id: number; nom: string; prenom: string; revenu_total: number }>;
    modesPaiement: Record<string, number>;
    derniersPaiements: Array<{
        id: number;
        montant_total: number;
        date_paiement: string;
        mode_paiement: string;
        statut: string;
        contrat: { numero_contrat: string };
        agent_contrat: { agent: { nom: string; prenom: string } };
    }>;
}

export default function Dashboard() {
    const { props } = usePage();
    const data = props as DashboardData;
     const [isChatOpen, setIsChatOpen] = useState(false);

    // Fonctions de formatage
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR');
    };

    // Fonction pour obtenir le nom du mois
    const getMonthName = (mois: number, annee: number) => {
        const date = new Date(annee, mois - 1);
        return date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
    };

    // Préparation des données avec gestion des cas vides
    const revenusChartData = [
        ['Mois', 'Revenus'],
        ...(data.revenusMensuels?.map(item => [
            item.mois_nom || getMonthName(item.mois, item.annee),
            Number(item.total) || 0
        ]) || [])
    ];

    const paiementsStatutData = [
        ['Statut', 'Nombre'],
        ...(Object.entries(data.paiementsParStatut || {}).map(([statut, count]) => [
            statut.charAt(0).toUpperCase() + statut.slice(1).replace('_', ' '),
            count
        ]) || [])
    ];

    const contratsStatutData = [
        ['Statut', 'Nombre'],
        ...(Object.entries(data.contratsParStatut || {}).map(([statut, count]) => [
            statut.charAt(0).toUpperCase() + statut.slice(1),
            count
        ]) || [['Aucun', 1]]) // Valeur par défaut si vide
    ];

    const modesPaiementData = [
        ['Mode', 'Nombre'],
        ...(Object.entries(data.modesPaiement || {}).map(([mode, count]) => [
            mode.charAt(0).toUpperCase() + mode.slice(1).replace('_', ' '),
            count
        ]) || [])
    ];

    const topAgentsData = [
        ['Agent', 'Revenus'],
        ...(data.topAgents?.map(agent => [
            `${agent.prenom} ${agent.nom}`.substring(0, 15) + ( `${agent.prenom} ${agent.nom}`.length > 15 ? '...' : ''),
            Number(agent.revenu_total) || 0
        ]) || [['Aucun agent', 0]])
    ];

    // Options communes pour les graphiques
    const chartOptions = {
        backgroundColor: 'transparent',
        legend: {
            textStyle: { color: '#6b7280' }
        },
        hAxis: {
            textStyle: { color: '#6b7280' }
        },
        vAxis: {
            textStyle: { color: '#6b7280' }
        },
        chartArea: {
            backgroundColor: 'transparent'
        }
    };

    // Composant de fallback pour les graphiques vides
    const EmptyChart = ({ message }: { message: string }) => (
        <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="text-center">
                <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm">{message}</p>
            </div>
        </div>
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tableau de Bord" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* Grid principale avec 4 cartes */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {/* Carte Revenu Total */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Revenu Total</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(data.stats?.revenuTotal || 0)}
                                </p>
                                <p className="text-xs text-green-600 dark:text-green-400">
                                    {(data.stats?.contratsActifs || 0)} contrats actifs
                                </p>
                            </div>
                            <div className="rounded-full bg-blue-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Carte Contrats */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Contrats</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {data.stats?.totalContrats || 0}
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                    {data.stats?.contratsActifs || 0} actifs
                                </p>
                            </div>
                            <div className="rounded-full bg-green-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Carte Agents */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Agents</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {data.stats?.totalAgents || 0}
                                </p>
                                <p className="text-xs text-orange-600 dark:text-orange-400">
                                    {(data.topAgents?.length || 0)} top performants
                                </p>
                            </div>
                            <div className="rounded-full bg-purple-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Carte Paiements en Attente */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-orange-600 dark:text-orange-400">En Attente</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {data.stats?.paiementsEnAttente || 0}
                                </p>
                                <p className="text-xs text-red-600 dark:text-red-400">
                                    Nécessite attention
                                </p>
                            </div>
                            <div className="rounded-full bg-orange-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Première ligne de graphiques */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Histogramme des revenus mensuels */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Évolution des Revenus Mensuels
                        </h3>
                        <div className="h-80">
                            {revenusChartData.length > 1 ? (
                                <Chart
                                    chartType="ColumnChart"
                                    data={revenusChartData}
                                    options={{
                                        ...chartOptions,
                                        title: '',
                                        colors: ['#3b82f6'],
                                        legend: { position: 'none' },
                                        hAxis: {
                                            title: 'Mois',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        vAxis: {
                                            title: 'Revenus (€)',
                                            format: 'currency',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        chartArea: { width: '85%', height: '75%' },
                                    }}
                                />
                            ) : (
                                <EmptyChart message="Aucune donnée de revenus disponible" />
                            )}
                        </div>
                    </div>

                    {/* Donut des statuts de contrats */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Répartition des Contrats
                        </h3>
                        <div className="h-80">
                            {contratsStatutData.length > 1 ? (
                                <Chart
                                    chartType="PieChart"
                                    data={contratsStatutData}
                                    options={{
                                        ...chartOptions,
                                        title: '',
                                        pieHole: 0.4,
                                        colors: ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
                                        legend: {
                                            position: 'labeled',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        pieSliceText: 'value',
                                    }}
                                />
                            ) : (
                                <EmptyChart message="Aucun contrat disponible" />
                            )}
                        </div>
                    </div>
                </div>

                {/* Deuxième ligne de graphiques */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Camembert des statuts de paiement */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Statuts des Paiements
                        </h3>
                        <div className="h-64">
                            {paiementsStatutData.length > 1 ? (
                                <Chart
                                    chartType="PieChart"
                                    data={paiementsStatutData}
                                    options={{
                                        ...chartOptions,
                                        title: '',
                                        colors: ['#10b981', '#f59e0b', '#ef4444'],
                                        legend: {
                                            position: 'right',
                                            textStyle: { color: '#6b7280' }
                                        },
                                    }}
                                />
                            ) : (
                                <EmptyChart message="Aucun paiement disponible" />
                            )}
                        </div>
                    </div>

                    {/* Graphique des modes de paiement */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Modes de Paiement
                        </h3>
                        <div className="h-64">
                            {modesPaiementData.length > 1 ? (
                                <Chart
                                    chartType="BarChart"
                                    data={modesPaiementData}
                                    options={{
                                        ...chartOptions,
                                        title: '',
                                        colors: ['#8b5cf6'],
                                        legend: { position: 'none' },
                                        hAxis: {
                                            title: 'Nombre',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        vAxis: {
                                            title: 'Mode',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        chartArea: { width: '80%', height: '80%' },
                                    }}
                                />
                            ) : (
                                <EmptyChart message="Aucun mode de paiement enregistré" />
                            )}
                        </div>
                    </div>

                    {/* Top 5 agents */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Top 5 Agents
                        </h3>
                        <div className="h-64">
                            {topAgentsData.length > 1 ? (
                                <Chart
                                    chartType="BarChart"
                                    data={topAgentsData}
                                    options={{
                                        ...chartOptions,
                                        title: '',
                                        colors: ['#ec4899'],
                                        legend: { position: 'none' },
                                        hAxis: {
                                            title: 'Revenus (€)',
                                            format: 'currency',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        chartArea: { width: '80%', height: '80%' },
                                    }}
                                />
                            ) : (
                                <EmptyChart message="Aucun agent avec des revenus" />
                            )}
                        </div>
                    </div>
                </div>

                {/* Derniers paiements */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg transition-all duration-300 hover:shadow-xl">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Derniers Paiements
                    </h3>
                    <div className="space-y-4">
                        {data.derniersPaiements && data.derniersPaiements.length > 0 ? (
                            data.derniersPaiements.map((paiement) => (
                                <div key={paiement.id} className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-3 transition-colors duration-300">
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            {paiement.agent_contrat?.agent?.prenom} {paiement.agent_contrat?.agent?.nom}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Contrat: {paiement.contrat?.numero_contrat} • {formatDate(paiement.date_paiement)}
                                        </p>
                                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                                            paiement.statut === 'effectue'
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                : paiement.statut === 'en_attente'
                                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                        }`}>
                                            {paiement.statut}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-semibold text-green-600 dark:text-green-400">
                                            {formatCurrency(paiement.montant_total)}
                                        </span>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                                            {paiement.mode_paiement}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p>Aucun paiement récent</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
