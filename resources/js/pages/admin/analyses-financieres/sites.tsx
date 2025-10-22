import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Chart } from "react-google-charts";
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Analyses Financières', href: '/admin/analyses-financieres/dashboard' },
    { title: 'Rentabilité par Site', href: '/admin/analyses-financieres/sites' },
];

interface SiteData {
    site: string;
    revenue: number;
    cout: number;
    marge: number;
    rentabilite: number;
    part: number;
}

interface PageProps {
    sites: SiteData[];
    totalRevenue: number;
}

export default function RentabiliteSites() {
    const { props } = usePage<PageProps>();
    const { sites, totalRevenue } = props;

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', minimumFractionDigits: 0 }).format(amount);

    // Données pour le graphique barres comparatives
    const barData = [
        ['Site', 'Revenu', 'Coût', 'Marge'],
        ...sites.map(s => [s.site, s.revenue, s.cout, s.marge])
    ];

    // Données pour le camembert
    const pieData = [
        ['Site', 'Part du Revenu'],
        ...sites.map(s => [s.site, s.part])
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rentabilité par Site" />

            <div className="p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                    Rentabilité par Site
                </h1>

                <p className="text-gray-600 dark:text-gray-300 mb-6">
                    Analyse des revenus, coûts et marges des sites — Total : <strong>{formatCurrency(totalRevenue)}</strong>
                </p>

                {/* Graphiques */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Revenus, Coûts, Marges */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                        <h3 className="text-lg font-semibold mb-2 dark:text-white">Comparatif Revenus / Coûts / Marges</h3>
                        <Chart
                            chartType="ColumnChart"
                            data={barData}
                            options={{
                                colors: ['#3b82f6', '#ef4444', '#10b981'],
                                legend: { position: 'top' },
                                chartArea: { width: '80%', height: '75%' },
                            }}
                            width="100%"
                            height="400px"
                        />
                    </div>

                    {/* Répartition des revenus */}
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                        <h3 className="text-lg font-semibold mb-2 dark:text-white">Répartition du Revenu par Site</h3>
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
                                <th className="px-4 py-2">Site</th>
                                <th className="px-4 py-2">Revenu</th>
                                <th className="px-4 py-2">Coût</th>
                                <th className="px-4 py-2">Marge</th>
                                <th className="px-4 py-2">Rentabilité</th>
                                <th className="px-4 py-2">Part</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sites.map((s, i) => (
                                <tr key={i} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                                    <td className="px-4 py-2 font-medium">{s.site}</td>
                                    <td className="px-4 py-2">{formatCurrency(s.revenue)}</td>
                                    <td className="px-4 py-2 text-red-500">{formatCurrency(s.cout)}</td>
                                    <td className="px-4 py-2 text-green-600">{formatCurrency(s.marge)}</td>
                                    <td className="px-4 py-2">{s.rentabilite.toFixed(1)}%</td>
                                    <td className="px-4 py-2">{s.part.toFixed(1)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
