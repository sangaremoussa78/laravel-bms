import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    Filter,
    Edit,
    Trash2,
    ChevronDown,
    Calendar,
    DollarSign,
    User,
    FileText,
    CheckCircle,
    Clock,
    XCircle,
    Download,
    Percent,
    BarChart3,
    Eye,
    X,
    CreditCard,
    Building,
    Phone,
    Mail
} from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Paiements',
        href: '/admin/paiements',
    },
];

interface Client {
    id: number;
    nom: string;
    entreprise: string;
    titre: string;
    email?: string;
    telephone?: string;
    adresse?: string;
    ville?: string;
    pays?: string;
}

interface Contrat {
    id: number;
    numero_contrat: string;
    client_id: number;
    client?: Client;
    montant_total?: number;
}

interface Agent {
    id: number;
    nom_complet: string;
    specialite?: string;
    email?: string;
    telephone?: string;
    statut?: string;
    date_embauche?: string;
}

interface PaiementDetail {
    id: number;
    montant_total: number;
    type_paiement: string;
    mode_paiement: string;
    date_paiement: string;
    statut: string;
    notes?: string;
    created_at: string;
}

interface PaiementGroupe {
    id: string;
    agent_contrat_id: number;
    agent_id: number;
    contrat_id: number;
    mois: number;
    mois_nom: string;
    annee: number;
    montant_total_contrat: number;
    montant_total_paye: number;
    reste_a_payer: number;
    derniere_date_paiement: string;
    modes_paiement: string[];
    types_paiement: string[];
    statut: 'complet' | 'partiel' | 'impaye';
    pourcentage_paye: number;
    agent: Agent;
    contrat: Contrat;
    client: Client;
    paiements_details?: PaiementDetail[];
    date_creation?: string;
    date_mise_a_jour?: string;
}

interface PaginationData {
    current_page: number;
    data: PaiementGroupe[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

interface PageProps {
    paiements: PaginationData;
    agentContrats: any[];
    clients: Client[];
    agents: Agent[];
    annees: number[];
    mois: Array<{ value: number; label: string }>;
    filters: {
        perPage?: number;
        search?: string;
        agent_id?: string;
        annee?: string;
        mois?: string;
        statut?: string;
    };
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

const STATUT_OPTIONS = [
    { value: '', label: 'Tous les statuts' },
    { value: 'complet', label: 'Complet' },
    { value: 'partiel', label: 'Partiel' },
    { value: 'impaye', label: 'Impayé' }
];

export default function PaiementsAdmin() {
    const { props } = usePage<PageProps>();
    const {
        paiements: initialPaiements,
        agentContrats,
        clients,
        agents,
        annees,
        mois: moisOptions,
        flash,
        errors: serverErrors = {},
        filters
    } = props;

    const [paiements, setPaiements] = useState<PaginationData>(initialPaiements);
    const [search, setSearch] = useState(filters?.search || '');
    const [perPage, setPerPage] = useState(filters?.perPage || 10);
    const [agentId, setAgentId] = useState(filters?.agent_id || '');
    const [annee, setAnnee] = useState(filters?.annee || '');
    const [mois, setMois] = useState(filters?.mois || '');
    const [statut, setStatut] = useState(filters?.statut || '');
    const [showFilters, setShowFilters] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [exportLoading, setExportLoading] = useState<string | null>(null);

    // États pour le modal de détails
    const [showModal, setShowModal] = useState(false);
    const [selectedPaiement, setSelectedPaiement] = useState<PaiementGroupe | null>(null);
    const [paiementsDetails, setPaiementsDetails] = useState<PaiementDetail[]>([]);
    const [loadingDetails, setLoadingDetails] = useState(false);

    // Synchroniser les paiements avec les props
    useEffect(() => {
        setPaiements(initialPaiements);
    }, [initialPaiements]);

    // Mettre à jour les erreurs du serveur
    useEffect(() => {
        setErrors(serverErrors);
    }, [serverErrors]);

    // Gérer les messages flash
    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                title: 'Succès!',
                text: flash.success,
                icon: 'success',
                timer: 3000,
                showConfirmButton: false,
            });
            setErrors({});
        }

        if (flash?.error) {
            Swal.fire({
                title: 'Erreur!',
                text: flash.error,
                icon: 'error',
                timer: 5000,
            });
        }
    }, [flash]);

    // Gestion de la recherche et filtres avec debounce
    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get('/admin/paiements', {
                search,
                perPage,
                agent_id: agentId,
                annee,
                mois,
                statut
            }, {
                preserveState: true,
                preserveScroll: true
            });
        }, 500);

        return () => clearTimeout(timeout);
    }, [search, perPage, agentId, annee, mois, statut]);

    // Fonctions d'export
    const handleExportGrouped = async () => {
        setExportLoading('grouped');
        try {
            const params = new URLSearchParams({
                search: search || '',
                agent_id: agentId || '',
                annee: annee || '',
                mois: mois || '',
                statut: statut || ''
            });
            window.open(`/admin/paiements/export-grouped?${params.toString()}`, '_blank');
        } catch (error) {
            console.error('Erreur lors de l\'export:', error);
            Swal.fire({
                title: 'Erreur!',
                text: 'Une erreur est survenue lors de l\'export groupé',
                icon: 'error',
                timer: 4000,
            });
        } finally {
            setTimeout(() => setExportLoading(null), 2000);
        }
    };

    const handleExportDetail = async () => {
        setExportLoading('detail');
        try {
            const params = new URLSearchParams({
                search: search || '',
                agent_id: agentId || '',
                annee: annee || '',
                mois: mois || '',
                statut: statut || ''
            });
            window.open(`/admin/paiements/export-detail?${params.toString()}`, '_blank');
        } catch (error) {
            console.error('Erreur lors de l\'export détaillé:', error);
            Swal.fire({
                title: 'Erreur!',
                text: 'Une erreur est survenue lors de l\'export détaillé',
                icon: 'error',
                timer: 4000,
            });
        } finally {
            setTimeout(() => setExportLoading(null), 2000);
        }
    };

    // Fonction pour ouvrir le modal et charger les détails
    const handleShowDetails = async (paiement: PaiementGroupe) => {
        setSelectedPaiement(paiement);
        setLoadingDetails(true);
        setShowModal(true);

        try {
            // Charger les détails des paiements depuis l'API
            const response = await fetch(`/admin/paiements/details?agent_contrat_id=${paiement.agent_contrat_id}&mois=${paiement.mois}&annee=${paiement.annee}`);
            const data = await response.json();

            setPaiementsDetails(data.paiements || []);
        } catch (error) {
            console.error('Erreur lors du chargement des détails:', error);
            setPaiementsDetails([]);
        } finally {
            setLoadingDetails(false);
        }
    };

    // Fonction pour fermer le modal
    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedPaiement(null);
        setPaiementsDetails([]);
    };

    const handleDelete = (id: string) => {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Vous ne pourrez pas annuler cette action!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/paiements/${id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire({
                            title: 'Supprimé!',
                            text: 'Le paiement a été supprimé avec succès.',
                            icon: 'success',
                            timer: 3000,
                            showConfirmButton: false,
                        });
                    },
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression du paiement',
                            icon: 'error',
                            timer: 4000,
                        });
                    }
                });
            }
        });
    };

    const getStatutColor = (statut: string) => {
        switch (statut) {
            case 'complet':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'partiel':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'impaye':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const getStatutIcon = (statut: string) => {
        switch (statut) {
            case 'complet':
                return <CheckCircle className="w-4 h-4" />;
            case 'partiel':
                return <Clock className="w-4 h-4" />;
            case 'impaye':
                return <XCircle className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    const getStatutPaiementColor = (statut: string) => {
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

    const getStatutPaiementIcon = (statut: string) => {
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

    // Gestion de la pagination
    const handlePageChange = (url: string | null) => {
        if (url) {
            router.get(url, {}, {
                preserveState: true,
                preserveScroll: true
            });
        }
    };

    const formatMontant = (montant: number): string => {
        if (montant === null || montant === undefined || isNaN(montant)) {
            return new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: 'XOF'
            }).format(0);
        }

        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF'
        }).format(montant);
    };

    // Fonction pour formater la date
    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('fr-FR');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Paiements" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Paiements
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Vue groupée par agent, mois et année
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={handleExportGrouped}
                            disabled={exportLoading !== null}
                            className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                        >
                            {exportLoading === 'grouped' ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                                <Download size={20} />
                            )}
                            {exportLoading === 'grouped' ? 'Export...' : 'Excel Groupé'}
                        </button>
                        <Link
                            href="/admin/paiements/create"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <Plus size={20} />
                            Nouveau Paiement
                        </Link>
                    </div>
                </div>

                {/* Filtres et recherche */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="p-4">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            {/* Recherche */}
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Rechercher par client, agent ou contrat..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                            </div>

                            {/* Bouton Filtres */}
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <Filter className="w-4 h-4" />
                                Filtres
                                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                            </button>
                        </div>

                        {/* Filtres avancés */}
                        {showFilters && (
                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                                {/* Agent */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Agent
                                    </label>
                                    <select
                                        value={agentId}
                                        onChange={(e) => setAgentId(e.target.value)}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="">Tous les agents</option>
                                        {agents.map((agent) => (
                                            <option key={agent.id} value={agent.id}>
                                                {agent.nom_complet}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Année */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Année
                                    </label>
                                    <select
                                        value={annee}
                                        onChange={(e) => setAnnee(e.target.value)}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="">Toutes les années</option>
                                        {annees.map((year) => (
                                            <option key={year} value={year}>
                                                {year}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Mois */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Mois
                                    </label>
                                    <select
                                        value={mois}
                                        onChange={(e) => setMois(e.target.value)}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="">Tous les mois</option>
                                        {moisOptions.map((moisOption) => (
                                            <option key={moisOption.value} value={moisOption.value}>
                                                {moisOption.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Statut */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Statut
                                    </label>
                                    <select
                                        value={statut}
                                        onChange={(e) => setStatut(e.target.value)}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        {STATUT_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Items par page */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Items par page
                                    </label>
                                    <select
                                        value={perPage}
                                        onChange={(e) => setPerPage(Number(e.target.value))}
                                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="10">10</option>
                                        <option value="25">25</option>
                                        <option value="50">50</option>
                                        <option value="100">100</option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Statistiques et pagination en haut */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {paiements.from} à {paiements.to} sur {paiements.total} groupe(s) de paiement(s)
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-600 dark:text-gray-400">
                                Éléments par page:
                            </label>
                            <select
                                value={perPage}
                                onChange={(e) => setPerPage(Number(e.target.value))}
                                className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            >
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Tableau des paiements groupés */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Période
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Agent & Contrat
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Montants
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Progression
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Dernier Paiement
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                                {paiements.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <FileText className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucun paiement trouvé</p>
                                                <p className="text-sm">Aucun paiement ne correspond à vos critères de recherche</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paiements.data.map((paiement) => (
                                        <tr
                                            key={paiement.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            {/* Période */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                        <Calendar size={16} className="text-white" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900 dark:text-white">
                                                            {paiement.mois_nom || 'N/A'} {paiement.annee || 'N/A'}
                                                        </div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                                            Groupe #{paiement.agent_contrat_id || 'N/A'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Agent & Contrat */}
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                            <User size={12} className="text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-gray-900 dark:text-white">
                                                                {paiement.agent?.nom_complet || 'Agent inconnu'}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                {paiement.agent?.specialite || 'Aucune spécialité'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-6 h-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                            <FileText size={12} className="text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm text-gray-900 dark:text-white">
                                                                {paiement.contrat?.numero_contrat || 'Contrat inconnu'}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                {paiement.client?.entreprise || paiement.client?.nom || 'Client inconnu'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Montants */}
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">Contrat:</span>
                                                        <span className="font-semibold text-gray-900 dark:text-white">
                                                            {formatMontant(paiement.montant_total_contrat)}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">Payé:</span>
                                                        <span className="font-semibold text-green-600 dark:text-green-400">
                                                            {formatMontant(paiement.montant_total_paye)}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">Reste:</span>
                                                        <span className="font-semibold text-red-600 dark:text-red-400">
                                                            {formatMontant(paiement.reste_a_payer)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Progression */}
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <Percent className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {paiement.pourcentage_paye}%
                                                        </span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full ${paiement.pourcentage_paye >= 100 ? 'bg-green-500' :
                                                                    paiement.pourcentage_paye > 0 ? 'bg-yellow-500' : 'bg-red-500'
                                                                }`}
                                                            style={{ width: `${Math.min(paiement.pourcentage_paye, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                                                        {paiement.modes_paiement.length > 0 ?
                                                            `${paiement.modes_paiement.length} mode(s) de paiement` :
                                                            'Aucun paiement'
                                                        }
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Dernier Paiement */}
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm text-gray-900 dark:text-white">
                                                            {formatDate(paiement.derniere_date_paiement)}
                                                        </span>
                                                    </div>
                                                    {paiement.types_paiement.length > 0 && (
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            Types: {paiement.types_paiement.join(', ')}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Statut */}
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatutColor(paiement.statut)
                                                    }`}>
                                                    {getStatutIcon(paiement.statut)}
                                                    <span className="ml-1 capitalize">
                                                        {paiement.statut}
                                                    </span>
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleShowDetails(paiement)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Voir les détails des paiements"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <Link
                                                        href={`/admin/paiements/create?agent_contrat_id=${paiement.agent_contrat_id}&mois=${paiement.mois}&annee=${paiement.annee}`}
                                                        className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Ajouter un paiement"
                                                    >
                                                        <Plus size={16} />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(paiement.id)}
                                                        className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination en bas */}
                    {paiements.data.length > 0 && (
                        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Page {paiements.current_page} sur {paiements.last_page}
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Bouton précédent */}
                                <button
                                    onClick={() => handlePageChange(paiements.prev_page_url)}
                                    disabled={!paiements.prev_page_url}
                                    className={`p-2 rounded-lg border transition-colors duration-200 ${paiements.prev_page_url
                                            ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                            : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                        }`}
                                >
                                    <ChevronDown className="w-4 h-4 transform rotate-90" />
                                </button>

                                {/* Liens de pagination */}
                                <div className="flex items-center gap-1">
                                    {paiements.links.slice(1, -1).map((link, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handlePageChange(link.url)}
                                            className={`min-w-[40px] px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${link.active
                                                    ? 'bg-blue-600 text-white border border-blue-600'
                                                    : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            {link.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Bouton suivant */}
                                <button
                                    onClick={() => handlePageChange(paiements.next_page_url)}
                                    disabled={!paiements.next_page_url}
                                    className={`p-2 rounded-lg border transition-colors duration-200 ${paiements.next_page_url
                                            ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                            : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                        }`}
                                >
                                    <ChevronDown className="w-4 h-4 transform -rotate-90" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de détails des paiements */}
            {showModal && selectedPaiement && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-full p-4">
                        {/* Overlay */}
                        <div
                            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
                            onClick={handleCloseModal}
                        ></div>

                        {/* Modal */}
                        <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden z-50">
                            {/* En-tête du modal */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                        Détails des Paiements
                                    </h2>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                        {selectedPaiement.mois_nom} {selectedPaiement.annee} - {selectedPaiement.agent.nom_complet} - {selectedPaiement.contrat.numero_contrat}
                                    </p>
                                </div>
                                <button
                                    onClick={handleCloseModal}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Contenu du modal */}
                            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                                {/* Informations générales */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    {/* Informations de l'agent */}
                                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                            <User size={16} />
                                            Informations de l'Agent
                                        </h3>
                                        <div className="space-y-2 text-sm">
                                            <div>
                                                <span className="font-medium text-gray-600 dark:text-gray-300">Nom:</span>
                                                <span className="ml-2 text-gray-900 dark:text-white">{selectedPaiement.agent.nom_complet}</span>
                                            </div>
                                            {selectedPaiement.agent.specialite && (
                                                <div>
                                                    <span className="font-medium text-gray-600 dark:text-gray-300">Spécialité:</span>
                                                    <span className="ml-2 text-gray-900 dark:text-white">{selectedPaiement.agent.specialite}</span>
                                                </div>
                                            )}
                                            {selectedPaiement.agent.email && (
                                                <div className="flex items-center gap-2">
                                                    <Mail size={14} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white">{selectedPaiement.agent.email}</span>
                                                </div>
                                            )}
                                            {selectedPaiement.agent.telephone && (
                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white">{selectedPaiement.agent.telephone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Informations du client */}
                                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                            <Building size={16} />
                                            Informations du Client
                                        </h3>
                                        <div className="space-y-2 text-sm">
                                            <div>
                                                <span className="font-medium text-gray-600 dark:text-gray-300">Entreprise:</span>
                                                <span className="ml-2 text-gray-900 dark:text-white">{selectedPaiement.client.entreprise}</span>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-600 dark:text-gray-300">Contact:</span>
                                                <span className="ml-2 text-gray-900 dark:text-white">{selectedPaiement.client.titre} {selectedPaiement.client.nom}</span>
                                            </div>
                                            {selectedPaiement.client.email && (
                                                <div className="flex items-center gap-2">
                                                    <Mail size={14} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white">{selectedPaiement.client.email}</span>
                                                </div>
                                            )}
                                            {selectedPaiement.client.telephone && (
                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white">{selectedPaiement.client.telephone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Résumé financier */}
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                        <DollarSign size={16} />
                                        Résumé Financier
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {formatMontant(selectedPaiement.montant_total_contrat)}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">Montant Contrat</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                {formatMontant(selectedPaiement.montant_total_paye)}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">Total Payé</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                                                {formatMontant(selectedPaiement.reste_a_payer)}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">Reste à Payer</div>
                                        </div>
                                    </div>
                                    <div className="mt-3 text-center">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                            Progression: {selectedPaiement.pourcentage_paye}%
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                                            <div
                                                className={`h-2 rounded-full ${selectedPaiement.pourcentage_paye >= 100 ? 'bg-green-500' :
                                                        selectedPaiement.pourcentage_paye > 0 ? 'bg-yellow-500' : 'bg-red-500'
                                                    }`}
                                                style={{ width: `${Math.min(selectedPaiement.pourcentage_paye, 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Liste des paiements détaillés */}
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                        <CreditCard size={16} />
                                        Détails des Paiements
                                    </h3>

                                    {loadingDetails ? (
                                        <div className="text-center py-8">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                            <p className="text-gray-600 dark:text-gray-400 mt-2">Chargement des détails...</p>
                                        </div>
                                    ) : paiementsDetails.length === 0 ? (
                                        <div className="text-center py-8 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                            <p className="text-gray-600 dark:text-gray-400">Aucun paiement détaillé trouvé</p>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead className="bg-gray-50 dark:bg-gray-700">
                                                    <tr>
                                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                                                            Date
                                                        </th>
                                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                                                            Montant
                                                        </th>
                                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                                                            Type
                                                        </th>
                                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                                                            Mode
                                                        </th>
                                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                                                            Statut
                                                        </th>
                                                        <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                                                            Notes
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                                    {paiementsDetails.map((paiement) => (
                                                        <tr key={paiement.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                            <td className="px-4 py-3">
                                                                {formatDate(paiement.date_paiement)}
                                                            </td>
                                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                                {formatMontant(paiement.montant_total)}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span className="capitalize">{paiement.type_paiement}</span>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span className="capitalize">{paiement.mode_paiement}</span>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatutPaiementColor(paiement.statut)
                                                                    }`}>
                                                                    {getStatutPaiementIcon(paiement.statut)}
                                                                    <span className="ml-1 capitalize">
                                                                        {paiement.statut === 'effectue' ? 'Effectué' :
                                                                            paiement.statut === 'en_attente' ? 'En attente' : 'Annulé'}
                                                                    </span>
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400 max-w-xs truncate">
                                                                {paiement.notes || 'Aucune note'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Pied du modal */}
                            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                                <button
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors"
                                >
                                    Fermer
                                </button>
                                <Link
                                    href={`/admin/paiements/create?agent_contrat_id=${selectedPaiement.agent_contrat_id}&mois=${selectedPaiement.mois}&annee=${selectedPaiement.annee}`}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    Ajouter un Paiement
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
