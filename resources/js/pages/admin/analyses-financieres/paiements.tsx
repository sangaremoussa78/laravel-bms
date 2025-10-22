import { Head, usePage } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
import { Chart } from "react-google-charts";
import { type BreadcrumbItem } from "@/types";

const breadcrumbs: BreadcrumbItem[] = [
  { title: "Analyses Financières", href: "/admin/analyses-financieres/dashboard" },
  { title: "Analyse des Paiements", href: "/admin/analyses-financieres/paiements" },
];

interface PaiementMensuel {
  mois: string;
  total: number;
}

interface TopClient {
  client: string;
  montant: number;
}

interface PageProps {
  statuts: (string | number)[][];
  paiementsMensuels: PaiementMensuel[];
  totalEncaisse: number;
  totalAttente: number;
  totalRetard: number;
  delaiMoyen: number;
  topClients: TopClient[];
}

export default function AnalysePaiements() {
  const { props } = usePage<PageProps>();
  const {
    statuts,
    paiementsMensuels,
    totalEncaisse,
    totalAttente,
    totalRetard,
    delaiMoyen,
    topClients,
  } = props;

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(amount);

  const barData = [
    ["Mois", "Paiements encaissés"],
    ...paiementsMensuels.map((p) => [p.mois, p.total]),
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Analyse des Paiements" />

      <div className="p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Analyse des Paiements
        </h1>

        {/* Résumé */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/40 p-4 rounded-lg shadow">
            <h4 className="text-gray-700 dark:text-gray-300 font-medium">
              Total encaissé
            </h4>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {formatCurrency(totalEncaisse)}
            </p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/40 p-4 rounded-lg shadow">
            <h4 className="text-gray-700 dark:text-gray-300 font-medium">
              En attente
            </h4>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {formatCurrency(totalAttente)}
            </p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/40 p-4 rounded-lg shadow">
            <h4 className="text-gray-700 dark:text-gray-300 font-medium">
              En retard
            </h4>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(totalRetard)}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/40 p-4 rounded-lg shadow">
            <h4 className="text-gray-700 dark:text-gray-300 font-medium">
              Délai moyen de retard
            </h4>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {delaiMoyen.toFixed(1)} jours
            </p>
          </div>
        </div>

        {/* Graphiques */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="text-lg font-semibold mb-2 dark:text-white">
              Tendance des paiements encaissés (12 derniers mois)
            </h3>
            <Chart
              chartType="LineChart"
              data={barData}
              options={{
                colors: ["#3b82f6"],
                legend: { position: "none" },
                chartArea: { width: "85%", height: "75%" },
              }}
              width="100%"
              height="400px"
            />
          </div>

          <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="text-lg font-semibold mb-2 dark:text-white">
              Répartition par statut
            </h3>
            <Chart
              chartType="PieChart"
              data={statuts}
              options={{
                pieHole: 0.4,
                colors: ["#10b981", "#f59e0b", "#ef4444"],
                legend: { position: "right", textStyle: { color: "#6b7280" } },
              }}
              width="100%"
              height="400px"
            />
          </div>
        </div>

        {/* Top Clients */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-3 dark:text-white">
            Top 5 des clients les plus payeurs
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-300">
              <thead className="bg-gray-100 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-2">Client</th>
                  <th className="px-4 py-2">Montant total</th>
                </tr>
              </thead>
              <tbody>
                {topClients.map((c, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-4 py-2 font-medium">{c.client}</td>
                    <td className="px-4 py-2">{formatCurrency(c.montant)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
