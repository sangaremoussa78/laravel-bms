import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Save,
    DollarSign,
    Calendar,
    User,
    Building,
    FileText,
    CheckCircle,
    Clock,
    XCircle,
    Loader
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Paiements',
        href: '/admin/paiements',
    },
    {
        title: 'Modifier le Paiement',
        href: '/admin/paiements/edit',
    },
];

interface Client {
    id: number;
    nom: string;
    entreprise: string;
    titre: string;
}

interface Site {
    id: number;
    nom: string;
    client?: Client;
}

interface Contrat {
    id: number;
    numero_contrat: string;
    site?: Site;
}

interface Agent {
    id: number;
    nom_complet: string;
}

interface AgentContrat {
    id: number;
    montant_total: number;
    contrat?: Contrat;
    agent?: Agent;
}

interface Paiement {
    id: number;
    agent_contrat_id: number;
    client_id: number;
    agent_id: number;
    montant_total: number;
    type_paiement: string;
    date_paiement: string;
    mode_paiement: string;
    annee: number;
    statut: string;
    notes?: string;
    created_at: string;
    updated_at: string;
    agentContrat?: AgentContrat;
    client?: Client;
    agent?: Agent;
}

interface PageProps {
    paiement: Paiement;
    agentContrats: AgentContrat[];
    clients: Client[];
    agents: Agent[];
    errors?: Record<string, string>;
    flash?: {
        success?: string;
        error?: string;
    };

    [key: string]: unknown;
}

export default function Edit() {
    const { props } = usePage<PageProps>();
    const { paiement, agentContrats, clients, agents, errors: serverErrors = {}, flash } = props;

    const [formData, setFormData] = useState({
        agent_contrat_id: paiement.agent_contrat_id.toString(),
        montant_total: paiement.montant_total.toString(),
        type_paiement: paiement.type_paiement,
        date_paiement: paiement.date_paiement.split('T')[0],
        mode_paiement: paiement.mode_paiement,
        annee: paiement.annee,
        statut: paiement.statut,
        notes: paiement.notes || ''
    });

    const [selectedAgentContrat, setSelectedAgentContrat] = useState<AgentContrat | null>(null);
    const [montantTotalPaye, setMontantTotalPaye] = useState(0);
    const [montantRestant, setMontantRestant] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingInfo, setIsLoadingInfo] = useState(false);

    useEffect(() => {
        setErrors(serverErrors);
    }, [serverErrors]);

    useEffect(() => {
        if (formData.agent_contrat_id) {
            fetchAgentContratInfo(formData.agent_contrat_id);
        }
    }, [formData.agent_contrat_id]);

    useEffect(() => {
        // Charger les informations de l'agent contrat actuel au montage
        if (paiement.agent_contrat_id) {
            fetchAgentContratInfo(paiement.agent_contrat_id.toString());
        }
    }, []);

    const fetchAgentContratInfo = async (agentContratId: string) => {
        setIsLoadingInfo(true);
        try {
            const response = await fetch(`/admin/paiements/agent-contrat-info/${agentContratId}`);
            const data = await response.json();

            if (response.ok) {
                setSelectedAgentContrat(data.agent_contrat);
                setMontantTotalPaye(data.montant_total_paye);
                setMontantRestant(data.montant_restant);
            }
        } catch (error) {
            console.error('Erreur lors du chargement des informations:', error);
        } finally {
            setIsLoadingInfo(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const submitData = {
            ...formData,
            montant_total: parseFloat(formData.montant_total) || 0
        };

        router.post(`/admin/paiements/${paiement.id}`, submitData, {
            onSuccess: () => {
                setIsLoading(false);
            },
            onError: (errors) => {
                setErrors(errors as Record<string, string>);
                setIsLoading(false);
            },
            preserveScroll: true
        });
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Effacer l'erreur du champ lorsqu'il est modifié
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    const formatMontant = (montant: number): string => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF'
        }).format(montant);
    };

    const getStatutColor = (statut: string) => {
        switch (statut) {
            case 'effectue':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'en_attente':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'annule':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const getStatutIcon = (statut: string) => {
        switch (statut) {
            case 'effectue':
                return <CheckCircle className="w-4 h-4" />;
            case 'en_attente':
                return <Clock className="w-4 h-4" />;
            case 'annule':
                return <XCircle className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modifier le Paiement" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Modifier le Paiement
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Modifier les informations du paiement #{paiement.id}
                        </p>
                    </div>
                    <Link
                        href="/admin/paiements"
                        className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <ArrowLeft size={20} />
                        Retour
                    </Link>
                </div>

                {/* Formulaire */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Formulaire principal */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                    Informations du paiement
                                </h2>

                                {/* Assignation Agent-Contrat */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Assignation Agent-Contrat *
                                    </label>
                                    <select
                                        value={formData.agent_contrat_id}
                                        onChange={(e) => handleInputChange('agent_contrat_id', e.target.value)}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        <option value="">Sélectionnez une assignation</option>
                                        {agentContrats.map((ac) => (
                                            <option key={ac.id} value={ac.id}>
                                                {ac.contrat?.numero_contrat} - {ac.agent?.nom_complet} ({formatMontant(ac.montant_total)})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.agent_contrat_id && (
                                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                            {errors.agent_contrat_id}
                                        </p>
                                    )}
                                </div>

                                {/* Informations de l'assignation sélectionnée */}
                                {isLoadingInfo && (
                                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center gap-3">
                                        <Loader className="w-5 h-5 text-blue-500 animate-spin" />
                                        <span className="text-blue-700 dark:text-blue-300">Chargement des informations...</span>
                                    </div>
                                )}

                                {selectedAgentContrat && !isLoadingInfo && (
                                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                        <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                                            Informations de l'assignation
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="text-blue-700 dark:text-blue-300">Client:</span>{' '}
                                                {selectedAgentContrat.contrat?.site?.client?.entreprise ||
                                                 selectedAgentContrat.contrat?.site?.client?.nom}
                                            </div>
                                            <div>
                                                <span className="text-blue-700 dark:text-blue-300">Site:</span>{' '}
                                                {selectedAgentContrat.contrat?.site?.nom}
                                            </div>
                                            <div>
                                                <span className="text-blue-700 dark:text-blue-300">Agent:</span>{' '}
                                                {selectedAgentContrat.agent?.nom_complet}
                                            </div>
                                            <div>
                                                <span className="text-blue-700 dark:text-blue-300">Montant total:</span>{' '}
                                                {formatMontant(selectedAgentContrat.montant_total)}
                                            </div>
                                            <div>
                                                <span className="text-blue-700 dark:text-blue-300">Déjà payé:</span>{' '}
                                                {formatMontant(montantTotalPaye)}
                                            </div>
                                            <div>
                                                <span className="text-blue-700 dark:text-blue-300">Reste à payer:</span>{' '}
                                                <span className="font-semibold">{formatMontant(montantRestant)}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Montant */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Montant (FCFA) *
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={formData.montant_total}
                                                onChange={(e) => handleInputChange('montant_total', e.target.value)}
                                                className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                        {errors.montant_total && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                                {errors.montant_total}
                                            </p>
                                        )}
                                    </div>

                                    {/* Type de paiement */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Type de paiement *
                                        </label>
                                        <select
                                            value={formData.type_paiement}
                                            onChange={(e) => handleInputChange('type_paiement', e.target.value)}
                                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            <option value="partiel">Paiement partiel</option>
                                            <option value="complet">Paiement complet</option>
                                        </select>
                                        {errors.type_paiement && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                                {errors.type_paiement}
                                            </p>
                                        )}
                                    </div>

                                    {/* Date de paiement */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de paiement *
                                        </label>
                                        <div className="relative">
                                            <Calendar className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="date"
                                                value={formData.date_paiement}
                                                onChange={(e) => handleInputChange('date_paiement', e.target.value)}
                                                className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                                required
                                            />
                                        </div>
                                        {errors.date_paiement && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                                {errors.date_paiement}
                                            </p>
                                        )}
                                    </div>

                                    {/* Mode de paiement */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Mode de paiement *
                                        </label>
                                        <select
                                            value={formData.mode_paiement}
                                            onChange={(e) => handleInputChange('mode_paiement', e.target.value)}
                                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            <option value="espèces">Espèces</option>
                                            <option value="virement">Virement bancaire</option>
                                            <option value="chèque">Chèque</option>
                                            <option value="mobile_money">Mobile Money</option>
                                            <option value="carte">Carte bancaire</option>
                                        </select>
                                        {errors.mode_paiement && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                                {errors.mode_paiement}
                                            </p>
                                        )}
                                    </div>

                                    {/* Année */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Année *
                                        </label>
                                        <select
                                            value={formData.annee}
                                            onChange={(e) => handleInputChange('annee', e.target.value)}
                                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            {Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i).map((year) => (
                                                <option key={year} value={year}>
                                                    {year}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.annee && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                                {errors.annee}
                                            </p>
                                        )}
                                    </div>

                                    {/* Statut */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Statut *
                                        </label>
                                        <select
                                            value={formData.statut}
                                            onChange={(e) => handleInputChange('statut', e.target.value)}
                                            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            <option value="en_attente">En attente</option>
                                            <option value="effectue">Effectué</option>
                                            <option value="annule">Annulé</option>
                                        </select>
                                        {errors.statut && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                                {errors.statut}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Notes */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Notes (optionnel)
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => handleInputChange('notes', e.target.value)}
                                        rows={3}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        placeholder="Notes supplémentaires sur le paiement..."
                                    />
                                    {errors.notes && (
                                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>

                                {/* Boutons */}
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                    >
                                        {isLoading ? (
                                            <Loader className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <Save size={20} />
                                        )}
                                        {isLoading ? 'Mise à jour...' : 'Modifier le paiement'}
                                    </button>
                                    <Link
                                        href="/admin/paiements"
                                        className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-lg transition-colors"
                                    >
                                        Annuler
                                    </Link>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Panneau latéral d'information */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 sticky top-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Informations importantes
                            </h3>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-white">Paiement complet</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Le montant doit correspondre exactement au montant restant à payer.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-white">Paiement partiel</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Le montant peut être inférieur au montant restant.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-white">Validation</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Le montant total des paiements ne peut pas dépasser le montant du contrat.
                                        </p>
                                    </div>
                                </div>

                                {selectedAgentContrat && (
                                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                        <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">
                                            Récapitulatif
                                        </h4>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-green-700 dark:text-green-300">Montant contrat:</span>
                                                <span className="font-semibold">{formatMontant(selectedAgentContrat.montant_total)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-green-700 dark:text-green-300">Déjà payé:</span>
                                                <span>{formatMontant(montantTotalPaye)}</span>
                                            </div>
                                            <div className="flex justify-between border-t border-green-200 dark:border-green-700 pt-2">
                                                <span className="text-green-700 dark:text-green-300 font-medium">Reste à payer:</span>
                                                <span className="font-bold text-green-800 dark:text-green-200">{formatMontant(montantRestant)}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
