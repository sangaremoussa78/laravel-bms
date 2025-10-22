import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, Users, Calendar, DollarSign, Building, User, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Assignations Agents-Contrats',
        href: '/admin/agent-contrats',
    },
];

interface Client {
    id: number;
    nom: string;
    entreprise: string;
}

interface Contrat {
    id: number;
    numero_contrat: string;
    montant_total: number;
    client?: Client;
}

interface Agent {
    id: number;
    nom_complet: string;
    specialite: string;
    telephone: string;
}

interface AgentContrat {
    id: number;
    contrat_id: number;
    agent_id: number;
    date_debut: string;
    date_fin: string;
    montant_total: number;
    annee: number;
    created_at: string;
    updated_at: string;
    contrat: Contrat;
    agent: Agent;
}

interface PaginationData {
    current_page: number;
    data: AgentContrat[];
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

interface ContratInfo {
    contrat: {
        id: number;
        numero_contrat: string;
        montant_total: number;
        client: {
            entreprise: string;
            nom: string;
        };
    };
    montant_total_assigné: number;
    montant_total_restant: number;
}

interface PageProps {
    agentContrats: PaginationData;
    contrats: Contrat[];
    agents: Agent[];
    filters: {
        perPage?: number;
        search?: string;
        contrat_id?: string;
        annee?: string;
    };
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

// Options d'années
const ANNEE_OPTIONS = [
    { value: '', label: 'Toutes les années' },
    { value: '2024', label: '2024' },
    { value: '2025', label: '2025' },
    { value: '2026', label: '2026' },
    { value: '2027', label: '2027' },
    { value: '2028', label: '2028' },
    { value: '2029', label: '2029' },
    { value: '2030', label: '2030' }
];

export default function AgentContrats() {
    const { props } = usePage<PageProps>();
    const { agentContrats: initialAgentContrats, contrats, agents, flash, errors: serverErrors = {}, filters } = props;

    const [agentContrats, setAgentContrats] = useState<PaginationData>(initialAgentContrats);
    const [editingAgentContrat, setEditingAgentContrat] = useState<AgentContrat | null>(null);
    const [newAgentContrat, setNewAgentContrat] = useState({
        contrat_id: "",
        agent_id: "",
        date_debut: "",
        date_fin: "",
        montant_total: "",
        annee: new Date().getFullYear().toString()
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);
    const [search, setSearch] = useState(filters?.search || '');
    const [contratId, setContratId] = useState(filters?.contrat_id || '');
    const [annee, setAnnee] = useState(filters?.annee || '');
    const [contratInfo, setContratInfo] = useState<ContratInfo | null>(null);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Synchroniser les données avec les props
    useEffect(() => {
        setAgentContrats(initialAgentContrats);
    }, [initialAgentContrats]);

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

    // NE PAS fermer le modal quand on clique à l'extérieur
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // Fonction vide - le modal ne se ferme pas quand on clique à l'extérieur
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isAddingModalOpen, isEditingModalOpen]);

    // Fonctions utilitaires pour la gestion des erreurs
    const clearError = (field: string) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    };

    const clearAllErrors = () => {
        setErrors({});
    };

    const getError = (field: string): string | undefined => {
        return errors[field];
    };

    const hasError = (field: string): boolean => {
        return !!errors[field];
    };

    const hasErrors = (): boolean => {
        return Object.keys(errors).length > 0;
    };

    // Récupérer les informations du contrat quand il change
    useEffect(() => {
        if (newAgentContrat.contrat_id) {
            fetch(`/admin/agent-contrats/contrat-info/${newAgentContrat.contrat_id}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Contrat non trouvé');
                    }
                    return response.json();
                })
                .then((data: ContratInfo) => setContratInfo(data))
                .catch(() => setContratInfo(null));
        } else {
            setContratInfo(null);
        }
    }, [newAgentContrat.contrat_id]);

    // Composant de résumé des erreurs
    const ErrorSummary = () => {
        if (!hasErrors()) return null;

        return (
            <div className="mb-6 p-4 border border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700 rounded-lg">
                <h4 className="text-red-800 dark:text-red-200 font-semibold mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Veuillez corriger les erreurs suivantes :
                </h4>
                <ul className="list-disc list-inside text-red-700 dark:text-red-300 text-sm space-y-1">
                    {Object.entries(errors).map(([field, message]) => (
                        <li key={field}>{message}</li>
                    ))}
                </ul>
            </div>
        );
    };

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newAgentContrat.contrat_id) {
            newErrors.contrat_id = 'Le contrat est obligatoire.';
        }

        if (!newAgentContrat.agent_id) {
            newErrors.agent_id = 'L\'agent est obligatoire.';
        }

        if (!newAgentContrat.date_debut) {
            newErrors.date_debut = 'La date de début est obligatoire.';
        }

        if (!newAgentContrat.date_fin) {
            newErrors.date_fin = 'La date de fin est obligatoire.';
        } else if (newAgentContrat.date_debut && newAgentContrat.date_fin <= newAgentContrat.date_debut) {
            newErrors.date_fin = 'La date de fin doit être postérieure à la date de début.';
        }

        if (!newAgentContrat.montant_total || parseFloat(newAgentContrat.montant_total) <= 0) {
            newErrors.montant_total = 'Le montant doit être supérieur à 0.';
        }

        if (!newAgentContrat.annee) {
            newErrors.annee = 'L\'année est obligatoire.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return false;
        }

        return true;
    };

    // Gestion de la recherche et filtres
    const handleSearch = (newSearch: string) => {
        setSearch(newSearch);
        router.get('/admin/agent-contrats', {
            perPage,
            search: newSearch,
            contrat_id: contratId,
            annee
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const handleContratChange = (newContratId: string) => {
        setContratId(newContratId);
        router.get('/admin/agent-contrats', {
            perPage,
            search,
            contrat_id: newContratId,
            annee
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const handleAnneeChange = (newAnnee: string) => {
        setAnnee(newAnnee);
        router.get('/admin/agent-contrats', {
            perPage,
            search,
            contrat_id: contratId,
            annee: newAnnee
        }, {
            preserveState: true,
            preserveScroll: true
        });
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

    const handlePerPageChange = (newPerPage: number) => {
        setPerPage(newPerPage);
        router.get('/admin/agent-contrats', {
            perPage: newPerPage,
            search,
            contrat_id: contratId,
            annee
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ouvrir le modal d'ajout
    const openAddModal = () => {
        setIsAddingModalOpen(true);
        clearAllErrors();
        setNewAgentContrat({
            contrat_id: "",
            agent_id: "",
            date_debut: "",
            date_fin: "",
            montant_total: "",
            annee: new Date().getFullYear().toString()
        });
        setContratInfo(null);
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
        setContratInfo(null);
    };

    // Ouvrir le modal d'édition
    const openEditModal = (agentContrat: AgentContrat) => {
        setEditingAgentContrat(agentContrat);
        setNewAgentContrat({
            contrat_id: agentContrat.contrat_id.toString(),
            agent_id: agentContrat.agent_id.toString(),
            date_debut: agentContrat.date_debut,
            date_fin: agentContrat.date_fin,
            montant_total: agentContrat.montant_total.toString(),
            annee: agentContrat.annee.toString()
        });
        setErrors({});
        setIsEditingModalOpen(true);
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingAgentContrat(null);
        setIsEditingModalOpen(false);
        setErrors({});
        setContratInfo(null);
    };

    // Ajouter une nouvelle assignation
    const handleAddAgentContrat = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        router.post('/admin/agent-contrats', newAgentContrat, {
            onSuccess: () => {
                closeAddModal();
                setIsSubmitting(false);
                setErrors({});
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setErrors(errors);
            },
            preserveScroll: true
        });
    };

    // Modifier une assignation
    const handleSaveEdit = () => {
        if (!editingAgentContrat) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        router.post(`/admin/agent-contrats/${editingAgentContrat.id}`, newAgentContrat, {
            onSuccess: () => {
                closeEditModal();
                setIsSubmitting(false);
                setErrors({});
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setErrors(errors);
            },
            preserveScroll: true
        });
    };

    // Supprimer une assignation
    const handleDeleteAgentContrat = (id: number) => {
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
                router.delete(`/admin/agent-contrats/${id}`, {
                    preserveScroll: true,
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression de l\'assignation',
                            icon: 'error',
                            timer: 4000,
                        });
                    }
                });
            }
        });
    };

    // Formater le montant
    const formatMontant = (montant: number): string => {
        if (isNaN(montant) || montant === null || montant === undefined) {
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Assignations Agents-Contrats" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Assignations Agents-Contrats
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les assignations d'agents aux contrats
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvelle Assignation
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Filtres et recherche */}
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Rechercher par agent ou numéro de contrat..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <select
                            value={contratId}
                            onChange={(e) => handleContratChange(e.target.value)}
                            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Tous les contrats</option>
                            {contrats.map((contrat) => (
                                <option key={contrat.id} value={contrat.id}>
                                    {contrat.numero_contrat}
                                </option>
                            ))}
                        </select>
                        <select
                            value={annee}
                            onChange={(e) => handleAnneeChange(e.target.value)}
                            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            {ANNEE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Statistiques et pagination en haut */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {agentContrats.from} à {agentContrats.to} sur {agentContrats.total} assignation(s)
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-600 dark:text-gray-400">
                                Éléments par page:
                            </label>
                            <select
                                value={perPage}
                                onChange={(e) => handlePerPageChange(Number(e.target.value))}
                                className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                            >
                                <option value="5">5</option>
                                <option value="10">10</option>
                                <option value="20">20</option>
                                <option value="50">50</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Tableau des assignations */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Assignation
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Contrat & Client
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Agent
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Période
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Montant
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Année
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                                {agentContrats.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <Users className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucune assignation trouvée</p>
                                                <p className="text-sm">Commencez par ajouter votre première assignation</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    agentContrats.data.map((agentContrat) => (
                                        <tr
                                            key={agentContrat.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                        <Users size={16} className="text-white" />
                                                    </div>
                                                    <div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            ID: {agentContrat.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Building className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium text-gray-900 dark:text-white">
                                                            {agentContrat.contrat.numero_contrat}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                                            {agentContrat.contrat.client?.entreprise || 'Client non défini'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="font-medium text-gray-900 dark:text-white">
                                                        {agentContrat.agent.nom_complet}
                                                    </div>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400">
                                                        {agentContrat.agent.specialite}
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        {agentContrat.agent.telephone}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm text-gray-900 dark:text-white">
                                                            {new Date(agentContrat.date_debut).toLocaleDateString('fr-FR')}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        <span className="text-sm text-gray-900 dark:text-white">
                                                            {new Date(agentContrat.date_fin).toLocaleDateString('fr-FR')}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <DollarSign className="w-4 h-4 text-gray-400" />
                                                    <span className="font-semibold text-gray-900 dark:text-white">
                                                        {formatMontant(agentContrat.montant_total)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                    {agentContrat.annee}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(agentContrat)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Modifier"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAgentContrat(agentContrat.id)}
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
                </div>

                {/* Pagination en bas */}
                {agentContrats.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {agentContrats.current_page} sur {agentContrats.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(agentContrats.prev_page_url)}
                                disabled={!agentContrats.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    agentContrats.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {agentContrats.links.slice(1, -1).map((link, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handlePageChange(link.url)}
                                        className={`min-w-[40px] px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                                            link.active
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
                                onClick={() => handlePageChange(agentContrats.next_page_url)}
                                disabled={!agentContrats.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    agentContrats.next_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal d'ajout */}
            {isAddingModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-full p-4">
                        {/* Overlay transparent - NE FERME PAS le modal au clic */}
                        <div className="fixed inset-0 bg-transparent transition-opacity"></div>

                        {/* Modal */}
                        <div
                            ref={addModalRef}
                            className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
                        >
                            {/* En-tête du modal */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-b border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex justify-between items-center">
                                    <div className="flex-1 text-center">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Ajouter une Nouvelle Assignation
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer une nouvelle assignation agent-contrat
                                        </p>
                                    </div>
                                    <button
                                        onClick={closeAddModal}
                                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors ml-4"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {hasErrors() && <ErrorSummary />}

                                {/* Informations du contrat */}
                                {contratInfo && (
                                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
                                        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Informations du contrat</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Contrat:</span>
                                                <p className="text-blue-600 dark:text-blue-400">{contratInfo.contrat.numero_contrat}</p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Client:</span>
                                                <p className="text-blue-600 dark:text-blue-400">
                                                    {contratInfo.contrat.client.entreprise} - {contratInfo.contrat.client.nom}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Montant total:</span>
                                                <p className="text-blue-600 dark:text-blue-400">
                                                    {formatMontant(contratInfo.contrat.montant_total || 0)}
                                                </p>
                                            </div>
                                            <div className="md:col-span-3">
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Montant restant:</span>
                                                <p className="text-green-600 dark:text-green-400 font-semibold">
                                                    {formatMontant(contratInfo.montant_total_restant || 0)}
                                                </p>
                                            </div>
                                        </div>
                                        {/* Ajout d'une barre de progression */}
                                        <div className="mt-3">
                                            <div className="flex justify-between text-xs text-blue-700 dark:text-blue-300 mb-1">
                                                <span>Utilisation du budget</span>
                                                <span>
                                                    {contratInfo.contrat.montant_total ?
                                                        Math.round(((contratInfo.montant_total_assigné || 0) / contratInfo.contrat.montant_total) * 100)
                                                        : 0
                                                    }%
                                                </span>
                                            </div>
                                            <div className="w-full bg-blue-200 dark:bg-blue-700 rounded-full h-2">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${contratInfo.contrat.montant_total ?
                                                            Math.min(100, ((contratInfo.montant_total_assigné || 0) / contratInfo.contrat.montant_total) * 100)
                                                            : 0
                                                        }%`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Contrat *
                                        </label>
                                        <select
                                            value={newAgentContrat.contrat_id}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, contrat_id: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('contrat_id')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Sélectionnez un contrat</option>
                                            {contrats.map((contrat) => (
                                                <option key={contrat.id} value={contrat.id}>
                                                    {contrat.numero_contrat} - {contrat.client?.entreprise || 'Client non défini'}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('contrat_id') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('contrat_id')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Agent *
                                        </label>
                                        <select
                                            value={newAgentContrat.agent_id}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, agent_id: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('agent_id')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Sélectionnez un agent</option>
                                            {agents.map((agent) => (
                                                <option key={agent.id} value={agent.id}>
                                                    {agent.nom_complet} - {agent.specialite}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('agent_id') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('agent_id')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de début *
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgentContrat.date_debut}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, date_debut: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('date_debut')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('date_debut') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('date_debut')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de fin *
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgentContrat.date_fin}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, date_fin: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('date_fin')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('date_fin') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('date_fin')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Montant (FCFA) *
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={newAgentContrat.montant_total}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, montant_total: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('montant_total')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: 500000"
                                        />
                                        {hasError('montant_total') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('montant_total')}
                                            </p>
                                        )}
                                        {contratInfo && (
                                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                Budget restant: {formatMontant(contratInfo.montant_total_restant)}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Année *
                                        </label>
                                        <select
                                            value={newAgentContrat.annee}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, annee: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('annee')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {ANNEE_OPTIONS.filter(opt => opt.value !== '').map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('annee') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('annee')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddAgentContrat}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter l\'assignation'}
                                </button>
                                <button
                                    onClick={closeAddModal}
                                    disabled={isSubmitting}
                                    className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                    <X size={20} />
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal d'édition */}
            {isEditingModalOpen && editingAgentContrat && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-full p-4">
                        {/* Overlay transparent - NE FERME PAS le modal au clic */}
                        <div className="fixed inset-0 bg-transparent transition-opacity"></div>

                        {/* Modal */}
                        <div
                            ref={editModalRef}
                            className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
                        >
                            {/* En-tête du modal */}
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-b border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex justify-between items-center">
                                    <div className="flex-1 text-center">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Modifier l'Assignation
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations de l'assignation agent-contrat
                                        </p>
                                    </div>
                                    <button
                                        onClick={closeEditModal}
                                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors ml-4"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {hasErrors() && <ErrorSummary />}

                                {/* Informations du contrat */}
                                {contratInfo && (
                                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
                                        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Informations du contrat</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Contrat:</span>
                                                <p className="text-blue-600 dark:text-blue-400">{contratInfo.contrat.numero_contrat}</p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Client:</span>
                                                <p className="text-blue-600 dark:text-blue-400">
                                                    {contratInfo.contrat.client.entreprise} - {contratInfo.contrat.client.nom}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Montant total:</span>
                                                <p className="text-blue-600 dark:text-blue-400">
                                                    {formatMontant(contratInfo.contrat.montant_total || 0)}
                                                </p>
                                            </div>
                                            <div className="md:col-span-3">
                                                <span className="font-medium text-blue-700 dark:text-blue-300">Montant restant:</span>
                                                <p className="text-green-600 dark:text-green-400 font-semibold">
                                                    {formatMontant(contratInfo.montant_total_restant || 0)}
                                                </p>
                                            </div>
                                        </div>
                                        {/* Ajout d'une barre de progression */}
                                        <div className="mt-3">
                                            <div className="flex justify-between text-xs text-blue-700 dark:text-blue-300 mb-1">
                                                <span>Utilisation du budget</span>
                                                <span>
                                                    {contratInfo.contrat.montant_total ?
                                                        Math.round(((contratInfo.montant_total_assigné || 0) / contratInfo.contrat.montant_total) * 100)
                                                        : 0
                                                    }%
                                                </span>
                                            </div>
                                            <div className="w-full bg-blue-200 dark:bg-blue-700 rounded-full h-2">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${contratInfo.contrat.montant_total ?
                                                            Math.min(100, ((contratInfo.montant_total_assigné || 0) / contratInfo.contrat.montant_total) * 100)
                                                            : 0
                                                        }%`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Contrat *
                                        </label>
                                        <select
                                            value={newAgentContrat.contrat_id}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, contrat_id: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('contrat_id')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Sélectionnez un contrat</option>
                                            {contrats.map((contrat) => (
                                                <option key={contrat.id} value={contrat.id}>
                                                    {contrat.numero_contrat} - {contrat.client?.entreprise || 'Client non défini'}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('contrat_id') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('contrat_id')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Agent *
                                        </label>
                                        <select
                                            value={newAgentContrat.agent_id}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, agent_id: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('agent_id')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Sélectionnez un agent</option>
                                            {agents.map((agent) => (
                                                <option key={agent.id} value={agent.id}>
                                                    {agent.nom_complet} - {agent.specialite}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('agent_id') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('agent_id')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de début *
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgentContrat.date_debut}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, date_debut: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('date_debut')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('date_debut') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('date_debut')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de fin *
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgentContrat.date_fin}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, date_fin: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('date_fin')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('date_fin') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('date_fin')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Montant (FCFA) *
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={newAgentContrat.montant_total}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, montant_total: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('montant_total')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('montant_total') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('montant_total')}
                                            </p>
                                        )}
                                        {contratInfo && (
                                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                Budget restant: {formatMontant(contratInfo.montant_total_restant)}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Année *
                                        </label>
                                        <select
                                            value={newAgentContrat.annee}
                                            onChange={(e) => setNewAgentContrat(prev => ({ ...prev, annee: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('annee')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {ANNEE_OPTIONS.filter(opt => opt.value !== '').map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('annee') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('annee')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleSaveEdit}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Mise à jour...' : 'Mettre à jour l\'assignation'}
                                </button>
                                <button
                                    onClick={closeEditModal}
                                    disabled={isSubmitting}
                                    className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                    <X size={20} />
                                    Annuler
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
