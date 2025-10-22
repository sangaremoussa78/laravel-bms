import { Head, usePage } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
import { Chart } from "react-google-charts";
import { type BreadcrumbItem } from "@/types";

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Analyses Financières", href: "/admin/analyses-financieres/dashboard" },
  { title: "Prévisions Financières", href: "/admin/analyses-financieres/previsions" },
];

interface Historique {
  mois: string;
  total: number;
}

interface SiteRentable {
  site: string;
  revenu: number;
}

interface PageProps {
  historique: Historique[];
  forecast: number[];
  months: string[];
  growthRate: number;
  topSites: SiteRentable[];
}

export default function PrevisionsFinancieres() {
  const { props } = usePage<PageProps>();
  const { historique, forecast, months, growthRate, topSites } = props;

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(amount);

  // Données pour le graphique combiné
  const chartData = [
    ["Mois", "Revenus Réels", "Prévisions"],
    ...historique.map((h) => [h.mois, h.total, null]),
    ...months.map((m, i) => [m, null, forecast[i]]),
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Prévisions Financières" />

      <div className="p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Prévisions Financières
        </h1>

        {/* Indicateur de croissance */}
        <div className="bg-green-50 dark:bg-green-900/40 p-4 rounded-lg shadow mb-6">
          <h4 className="text-gray-700 dark:text-gray-300 font-medium">
            Taux de croissance mensuel moyen
          </h4>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            {growthRate.toFixed(2)}%
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Basé sur les 12 derniers mois de paiements
          </p>
        </div>

        {/* Graphique de prévision */}
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 mb-8">
          <h3 className="text-lg font-semibold mb-2 dark:text-white">
            Projection des revenus sur 6 mois
          </h3>
          <Chart
            chartType="LineChart"
            data={chartData}
            options={{
              colors: ["#3b82f6", "#10b981"],
              legend: { position: "bottom" },
              chartArea: { width: "85%", height: "70%" },
              lineWidth: 3,
              series: {
                0: { lineDashStyle: [0, 0] },
                1: { lineDashStyle: [4, 4] },
              },
            }}
            width="100%"
            height="400px"
          />
        </div>

        {/* Top sites récents */}
        <h3 className="text-lg font-semibold mb-3 dark:text-white">
          Sites les plus performants sur les 6 derniers mois
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="bg-gray-100 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-2">Site</th>
                <th className="px-4 py-2">Revenu</th>
              </tr>
            </thead>
            <tbody>
              {topSites.map((s, i) => (
                <tr
                  key={i}
                  className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-4 py-2 font-medium">{s.site}</td>
                  <td className="px-4 py-2">{formatCurrency(s.revenu)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
