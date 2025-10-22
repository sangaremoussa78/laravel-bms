import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Chart } from "react-google-charts";
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Analyses Financières', href: '/admin/analyses-financieres/dashboard' },
    { title: 'Performance par Client', href: '/admin/analyses-financieres/clients' },
];

interface ClientData {
    client: string;
    revenueTotal: number;
    nbContrats: number;
    nbPaiements: number;
    moyenneContrat: number;
    part: number;
}

interface PageProps {
    clients: ClientData[];
    revenueGlobal: number;
}

export default function PerformanceClients() {
    const { props } = usePage<PageProps>();
    const { clients, revenueGlobal } = props;

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(amount);

    const barData = [
        ['Client', 'Revenu Total (FCFA)'],
        ...clients.slice(0, 10).map(c => [c.client, c.revenueTotal])
    ];

    const pieData = [
        ['Client', 'Part du Revenu'],
        ...clients.slice(0, 10).map(c => [c.client, c.part])
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Performance par Client" />

            <div className="p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    Performance par Client
                </h1>

                <p className="text-gray-600 dark:text-gray-300 mb-6">
                    Analyse du revenu et des performances des clients — Total : <strong>{formatCurrency(revenueGlobal)}</strong>
                </p>

                {/* Graphiques */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                        <h3 className="text-lg font-semibold mb-2 dark:text-white">Top 10 Clients - Revenus</h3>
                        <Chart
                            chartType="BarChart"
                            data={barData}
                            options={{
                                colors: ['#3b82f6'],
                                legend: { position: 'none' },
                                chartArea: { width: '80%', height: '75%' },
                            }}
                            width="100%"
                            height="400px"
                        />
                    </div>

                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                        <h3 className="text-lg font-semibold mb-2 dark:text-white">Répartition du Revenu</h3>
                        <Chart
                            chartType="PieChart"
                            data={pieData}
                            options={{
                                pieHole: 0.4,
                                colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                                legend: { position: 'right', textStyle: { color: '#6b7280' } },
                            }}
                            width="100%"
                            height="400px"
                        />
                    </div>
                </div>

                {/* Tableau */}
                <div className="mt-8 overflow-x-auto">
                    <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-300">
                        <thead className="bg-gray-100 dark:bg-gray-800">
                            <tr>
                                <th className="px-4 py-2">Client</th>
                                <th className="px-4 py-2">Revenu Total</th>
                                <th className="px-4 py-2">Contrats</th>
                                <th className="px-4 py-2">Paiements</th>
                                <th className="px-4 py-2">Moyenne / Contrat</th>
                                <th className="px-4 py-2">Part du Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((c, i) => (
                                <tr key={i} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                                    <td className="px-4 py-2 font-medium">{c.client}</td>
                                    <td className="px-4 py-2">{formatCurrency(c.revenueTotal)}</td>
                                    <td className="px-4 py-2 text-center">{c.nbContrats}</td>
                                    <td className="px-4 py-2 text-center">{c.nbPaiements}</td>
                                    <td className="px-4 py-2">{formatCurrency(c.moyenneContrat)}</td>
                                    <td className="px-4 py-2">{c.part.toFixed(1)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
