// resources/js/pages/analyses-financieres/dashboard.tsx
import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Chart } from "react-google-charts";
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Analyses Financières',
        href: '/admin/analyses-financieres/dashboard'
    },
    {
        title: 'Tableau de Bord Financier',
        href: '/admin/analyses-financieres/dashboard'
    }
];

interface FinancialData {
    kpis: {
        revenueTotal: number;
        revenueMensuelMoyen: number;
        croissanceRevenue: number;
        margeBrute: number;
        tauxConversion: number;
        paiementsEnRetard: number;
        creanceClient: number;
    };
    revenueParMois: Array<{ mois: string; revenue: number; croissance: number }>;
    revenueParClient: Array<{ client: string; revenue: number; part: number }>;
    performanceAgents: Array<{
        agent: string;
        revenue: number;
        cout: number;
        marge: number;
        rentabilite: number;
    }>;
}

export default function FinancialDashboard() {
    const { props } = usePage();
    const data = props as FinancialData;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatPercent = (value: number) => {
        return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
    };

    // Données pour les graphiques
    const revenueTrendData = [
        ['Mois', 'Revenus', 'Croissance'],
        ...(data.revenueParMois?.map(item => [
            item.mois,
            item.revenue,
            item.croissance
        ]) || [])
    ];

    const clientRevenueData = [
        ['Client', 'Part du Revenue'],
        ...(data.revenueParClient?.map(item => [
            item.client,
            item.part
        ]) || [])
    ];

    const agentPerformanceData = [
        ['Agent', 'Revenue', 'Coût', 'Marge'],
        ...(data.performanceAgents?.map(item => [
            item.agent,
            item.revenue,
            item.cout,
            item.marge
        ]) || [])
    ];

    const agentRentabilityData = [
        ['Agent', 'Rentabilité (%)'],
        ...(data.performanceAgents?.map(item => [
            item.agent,
            item.rentabilite
        ]) || [])
    ];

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

    // Calcul des métriques supplémentaires
    const totalRevenueAgents = data.performanceAgents?.reduce((sum, agent) => sum + agent.revenue, 0) || 0;
    const totalCoutAgents = data.performanceAgents?.reduce((sum, agent) => sum + agent.cout, 0) || 0;
    const moyenneRentabiliteAgents = data.performanceAgents?.length > 0
        ? data.performanceAgents.reduce((sum, agent) => sum + agent.rentabilite, 0) / data.performanceAgents.length
        : 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tableau de Bord Financier" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* KPIs Principaux */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {/* Revenue Total */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Revenue Total</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(data.kpis?.revenueTotal || 0)}
                                </p>
                                <p className={`text-xs ${(data.kpis?.croissanceRevenue || 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatPercent(data.kpis?.croissanceRevenue || 0)} vs année dernière
                                </p>
                            </div>
                            <div className="rounded-full bg-blue-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Marge Brute */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-green-600 dark:text-green-400">Marge Brute</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {(data.kpis?.margeBrute || 0).toFixed(1)}%
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Après coûts agents
                                </p>
                            </div>
                            <div className="rounded-full bg-green-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Créance Clients */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Créance Clients</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(data.kpis?.creanceClient || 0)}
                                </p>
                                <p className="text-xs text-red-600 dark:text-red-400">
                                    {data.kpis?.paiementsEnRetard || 0} paiements en retard
                                </p>
                            </div>
                            <div className="rounded-full bg-orange-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Revenue Mensuel Moyen */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Revenue Mensuel</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(data.kpis?.revenueMensuelMoyen || 0)}
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                    Moyenne cette année
                                </p>
                            </div>
                            <div className="rounded-full bg-purple-500 p-3 text-white">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Métriques Agents */}
                <div className="grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-lg">
                        <div className="text-center">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Revenue Agents</p>
                            <p className="text-xl font-bold text-green-600 dark:text-green-400">
                                {formatCurrency(totalRevenueAgents)}
                            </p>
                        </div>
                    </div>
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-lg">
                        <div className="text-center">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Coût Agents</p>
                            <p className="text-xl font-bold text-red-600 dark:text-red-400">
                                {formatCurrency(totalCoutAgents)}
                            </p>
                        </div>
                    </div>
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-lg">
                        <div className="text-center">
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Rentabilité Moyenne</p>
                            <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                {moyenneRentabiliteAgents.toFixed(1)}%
                            </p>
                        </div>
                    </div>
                </div>

                {/* Première ligne de graphiques */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Évolution des Revenus */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Évolution des Revenus et Croissance
                        </h3>
                        <div className="h-80">
                            {revenueTrendData.length > 1 ? (
                                <Chart
                                    chartType="ComboChart"
                                    data={revenueTrendData}
                                    options={{
                                        ...chartOptions,
                                        seriesType: 'bars',
                                        series: {
                                            0: { type: 'bars', targetAxisIndex: 0 },
                                            1: { type: 'line', targetAxisIndex: 1, lineWidth: 3, pointSize: 5 }
                                        },
                                        vAxes: {
                                            0: {
                                                title: 'Revenus (FCFA)',
                                                format: 'short',
                                                textStyle: { color: '#6b7280' }
                                            },
                                            1: {
                                                title: 'Croissance (%)',
                                                format: '#\'%\'',
                                                textStyle: { color: '#6b7280' }
                                            }
                                        },
                                        colors: ['#3b82f6', '#10b981'],
                                        chartArea: { width: '85%', height: '75%' },
                                        legend: { position: 'top' },
                                    }}
                                />
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    Aucune donnée disponible
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Répartition par Client */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Top 10 Clients par Revenue
                        </h3>
                        <div className="h-80">
                            {clientRevenueData.length > 1 ? (
                                <Chart
                                    chartType="PieChart"
                                    data={clientRevenueData}
                                    options={{
                                        ...chartOptions,
                                        pieHole: 0.4,
                                        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316', '#a855f7', '#ec4899'],
                                        legend: {
                                            position: 'labeled',
                                            textStyle: {
                                                color: '#6b7280',
                                                fontSize: 11
                                            }
                                        },
                                        pieSliceText: 'percentage',
                                        tooltip: {
                                            text: 'percentage'
                                        },
                                        chartArea: { width: '95%', height: '80%' },
                                    }}
                                />
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    Aucune donnée disponible
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Deuxième ligne de graphiques */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Performance des Agents */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Performance Financière des Agents
                        </h3>
                        <div className="h-80">
                            {agentPerformanceData.length > 1 ? (
                                <Chart
                                    chartType="BarChart"
                                    data={agentPerformanceData}
                                    options={{
                                        ...chartOptions,
                                        isStacked: true,
                                        colors: ['#3b82f6', '#ef4444', '#10b981'],
                                        legend: {
                                            position: 'top',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        hAxis: {
                                            title: 'Montant (FCFA)',
                                            format: 'short',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        vAxis: {
                                            textStyle: { color: '#6b7280' }
                                        },
                                        chartArea: { width: '80%', height: '70%' },
                                    }}
                                />
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    Aucune donnée disponible
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Rentabilité des Agents */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Rentabilité par Agent (%)
                        </h3>
                        <div className="h-80">
                            {agentRentabilityData.length > 1 ? (
                                <Chart
                                    chartType="BarChart"
                                    data={agentRentabilityData}
                                    options={{
                                        ...chartOptions,
                                        colors: ['#8b5cf6'],
                                        legend: { position: 'none' },
                                        hAxis: {
                                            title: 'Rentabilité (%)',
                                            format: '#\'%\'',
                                            textStyle: { color: '#6b7280' }
                                        },
                                        vAxis: {
                                            textStyle: { color: '#6b7280' }
                                        },
                                        chartArea: { width: '80%', height: '70%' },
                                        bar: { groupWidth: '70%' },
                                    }}
                                />
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    Aucune donnée disponible
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Tableau détaillé des agents */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Détail de la Performance des Agents
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th className="px-4 py-3">Agent</th>
                                    <th className="px-4 py-3 text-right">Revenue</th>
                                    <th className="px-4 py-3 text-right">Coût</th>
                                    <th className="px-4 py-3 text-right">Marge</th>
                                    <th className="px-4 py-3 text-right">Rentabilité</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.performanceAgents?.map((agent, index) => (
                                    <tr key={index} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                            {agent.agent}
                                        </td>
                                        <td className="px-4 py-3 text-right text-green-600 dark:text-green-400">
                                            {formatCurrency(agent.revenue)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-red-600 dark:text-red-400">
                                            {formatCurrency(agent.cout)}
                                        </td>
                                        <td className={`px-4 py-3 text-right ${
                                            agent.marge >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                        }`}>
                                            {formatCurrency(agent.marge)}
                                        </td>
                                        <td className={`px-4 py-3 text-right ${
                                            agent.rentabilite >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                        }`}>
                                            {agent.rentabilite.toFixed(1)}%
                                        </td>
                                    </tr>
                                ))}
                                {(!data.performanceAgents || data.performanceAgents.length === 0) && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                            Aucune donnée d'agent disponible
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
