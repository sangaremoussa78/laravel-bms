import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, Building, Users, Calendar, DollarSign, User, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sites',
        href: '/admin/sites',
    },
];

interface Client {
    id: number;
    nom: string;
    titre: string;
    entreprise: string | null;
}

interface Site {
    id: number;
    nom: string;
    client_id: number;
    commentaire: string | null;
    created_at: string;
    updated_at: string;
    client?: Client;
}

interface PaginationData {
    current_page: number;
    data: Site[];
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
    sites: PaginationData;
    clients: Client[];
    filters: {
        perPage?: number;
    };
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export default function Sites() {
    const { props } = usePage<PageProps>();
    const { sites: initialSites, clients, flash, errors: serverErrors = {}, filters } = props;

    const [sites, setSites] = useState<PaginationData>(initialSites);
    const [editingSite, setEditingSite] = useState<Site | null>(null);
    const [newSite, setNewSite] = useState({
        nom: "",
        client_id: "",
        commentaire: ""
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Mettre à jour les sites quand les props changent
    useEffect(() => {
        setSites(initialSites);
    }, [initialSites]);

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

    // Ouvrir le modal d'ajout
    const openAddModal = () => {
        setIsAddingModalOpen(true);
        clearAllErrors();
        setNewSite({
            nom: "",
            client_id: "",
            commentaire: ""
        });
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (site: Site) => {
        setEditingSite(site);
        setNewSite({
            nom: site.nom,
            client_id: site.client_id.toString(),
            commentaire: site.commentaire || ""
        });
        setIsEditingModalOpen(true);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingSite(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newSite.nom.trim()) {
            newErrors.nom = 'Le nom du site est obligatoire.';
        }

        if (!newSite.client_id) {
            newErrors.client_id = 'Le client est obligatoire.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return false;
        }

        return true;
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
        router.get('/admin/sites', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Obtenir le nom complet du client
    const getClientName = (client: Client | undefined) => {
        if (!client) return 'Non assigné';

        if (client.entreprise) {
            return `${client.entreprise} (${client.titre} ${client.nom})`;
        }

        return `${client.titre} ${client.nom}`;
    };

    // Ajouter un nouveau site
    const handleAddSite = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = {
            ...newSite,
            client_id: parseInt(newSite.client_id)
        };

        router.post('/admin/sites', formData, {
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

    // Modifier un site
    const handleSaveEdit = () => {
        if (!editingSite) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = {
            ...newSite,
            client_id: parseInt(newSite.client_id),
            _method: 'POST'
        };

        router.post(`/admin/sites/${editingSite.id}`, formData, {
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

    // Supprimer un site
    const handleDeleteSite = (id: number) => {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Cette action est irréversible! Le site sera définitivement supprimé.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/sites/${id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        // Mettre à jour localement pour un feedback immédiat
                        setSites(prev => ({
                            ...prev,
                            data: prev.data.filter(site => site.id !== id),
                            total: prev.total - 1
                        }));
                    },
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression du site',
                            icon: 'error',
                            timer: 4000,
                        });
                    }
                });
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Sites" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Sites
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les sites et chantiers de votre entreprise
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouveau Site
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {sites.from} à {sites.to} sur {sites.total} site(s)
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

                {/* Liste des sites */}
                <div className="grid gap-6">
                    {sites.data.map((site) => (
                        <div
                            key={site.id}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                        >
                            <div className="flex flex-col gap-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Building className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                                {site.nom}
                                            </h3>
                                        </div>
                                        {site.commentaire && (
                                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
                                                {site.commentaire}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end gap-2 ml-4">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                            ID: {site.id}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Client</p>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {getClientName(site.client)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <Calendar className="w-5 h-5 text-green-600 dark:text-green-400" />
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Créé le</p>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {new Date(site.created_at).toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                        <div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Modifié le</p>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {new Date(site.updated_at).toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <button
                                        onClick={() => openEditModal(site)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                    >
                                        <Edit size={16} />
                                        Modifier
                                    </button>
                                    <button
                                        onClick={() => handleDeleteSite(site.id)}
                                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                    >
                                        <Trash2 size={16} />
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                {sites.total > sites.per_page && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {sites.current_page} sur {sites.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(sites.prev_page_url)}
                                disabled={!sites.prev_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <ChevronLeft size={16} />
                                Précédent
                            </button>

                            {/* Numéros de page */}
                            <div className="flex gap-1">
                                {sites.links.slice(1, -1).map((link, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handlePageChange(link.url)}
                                        disabled={!link.url || link.active}
                                        className={`min-w-[40px] px-3 py-2 text-sm border rounded-lg transition-colors ${
                                            link.active
                                                ? 'border-blue-500 bg-blue-500 text-white'
                                                : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        {link.label}
                                    </button>
                                ))}
                            </div>

                            {/* Bouton suivant */}
                            <button
                                onClick={() => handlePageChange(sites.next_page_url)}
                                disabled={!sites.next_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Suivant
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {sites.data.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Building className="text-white" size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun site enregistré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre premier site ou chantier.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le premier site
                        </button>
                    </div>
                )}
            </div>

            {/* Modal d'ajout */}
            {isAddingModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-full p-4">
                        {/* Overlay transparent - NE FERME PAS le modal au clic */}
                        <div className="fixed inset-0 bg-transparent transition-opacity"></div>

                        {/* Modal avec ref */}
                        <div
                            ref={addModalRef}
                            className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
                        >
                            {/* En-tête du modal avec titre centré et mis en évidence */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-b border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex justify-between items-center">
                                    <div className="flex-1 text-center">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Ajouter un Nouveau Site
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouveau site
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

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom du site *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSite.nom}
                                            onChange={(e) => {
                                                setNewSite(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Site Alassane Sylla 1"
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Client *
                                        </label>
                                        <select
                                            value={newSite.client_id}
                                            onChange={(e) => {
                                                setNewSite(prev => ({
                                                    ...prev,
                                                    client_id: e.target.value
                                                }));
                                                clearError('client_id');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('client_id')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Sélectionnez un client</option>
                                            {clients.map(client => (
                                                <option key={client.id} value={client.id}>
                                                    {getClientName(client)}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('client_id') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('client_id')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Commentaire
                                    </label>
                                    <textarea
                                        value={newSite.commentaire}
                                        onChange={(e) => {
                                            setNewSite(prev => ({ ...prev, commentaire: e.target.value }));
                                            clearError('commentaire');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('commentaire')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Observations ou commentaires..."
                                    />
                                    {hasError('commentaire') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('commentaire')}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddSite}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter le site'}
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
            {isEditingModalOpen && editingSite && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-full p-4">
                        {/* Overlay transparent - NE FERME PAS le modal au clic */}
                        <div className="fixed inset-0 bg-transparent transition-opacity"></div>

                        {/* Modal avec ref */}
                        <div
                            ref={editModalRef}
                            className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
                        >
                            {/* En-tête du modal avec titre centré et mis en évidence */}
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-b border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex justify-between items-center">
                                    <div className="flex-1 text-center">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Modifier le Site
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations du site existant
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

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom du site *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSite.nom}
                                            onChange={(e) => {
                                                setNewSite(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Client *
                                        </label>
                                        <select
                                            value={newSite.client_id}
                                            onChange={(e) => {
                                                setNewSite(prev => ({
                                                    ...prev,
                                                    client_id: e.target.value
                                                }));
                                                clearError('client_id');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('client_id')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Sélectionnez un client</option>
                                            {clients.map(client => (
                                                <option key={client.id} value={client.id}>
                                                    {getClientName(client)}
                                                </option>
                                            ))}
                                        </select>
                                        {hasError('client_id') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('client_id')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Commentaire
                                    </label>
                                    <textarea
                                        value={newSite.commentaire}
                                        onChange={(e) => {
                                            setNewSite(prev => ({ ...prev, commentaire: e.target.value }));
                                            clearError('commentaire');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('commentaire')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                    />
                                    {hasError('commentaire') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('commentaire')}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <button
                                        onClick={handleSaveEdit}
                                        disabled={isSubmitting}
                                        className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                    >
                                        <Save size={20} />
                                        {isSubmitting ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                                    </button>
                                    <button
                                        onClick={closeEditModal}
                                        disabled={isSubmitting}
                                        className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                    >
                                        <X size={20} />
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
