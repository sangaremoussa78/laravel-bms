import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'About',
        href: '/admin/about',
    },
];

interface AboutItem {
    id: number;
    titre: string;
    description: string;
    background_gradient_from: string;
    background_gradient_via: string;
    background_gradient_to: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: AboutItem[];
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
    abouts: PaginationData;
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

export default function About() {
    const { props } = usePage<PageProps>();
    const { abouts: initialAbouts, flash, errors: serverErrors = {}, filters } = props;

    const [abouts, setAbouts] = useState<PaginationData>(initialAbouts);
    const [editingAbout, setEditingAbout] = useState<AboutItem | null>(null);
    const [newAbout, setNewAbout] = useState({
        titre: "",
        description: "",
        background_gradient_from: "#3b82f6",
        background_gradient_via: "#8b5cf6",
        background_gradient_to: "#ec4899",
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Mettre à jour les abouts quand les props changent
    useEffect(() => {
        setAbouts(initialAbouts);
    }, [initialAbouts]);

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

    // Effacer les erreurs quand on modifie un champ
    const clearError = (field: string) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    };

    // Effacer toutes les erreurs
    const clearAllErrors = () => {
        setErrors({});
    };

    // Fonction utilitaire pour obtenir les messages d'erreur
    const getError = (field: string): string | undefined => {
        return errors[field];
    };

    // Fonction utilitaire pour vérifier si un champ a une erreur
    const hasError = (field: string): boolean => {
        return !!errors[field];
    };

    // Vérifier s'il y a des erreurs
    const hasErrors = (): boolean => {
        return Object.keys(errors).length > 0;
    };

    // Afficher un résumé des erreurs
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
        setNewAbout({
            titre: "",
            description: "",
            background_gradient_from: "#3b82f6",
            background_gradient_via: "#8b5cf6",
            background_gradient_to: "#ec4899",
        });
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (about: AboutItem) => {
        setEditingAbout(about);
        setIsEditingModalOpen(true);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingAbout(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Ajouter un nouvel about
    const handleAddAbout = () => {
        // Validation côté client
        const newErrors: Record<string, string> = {};

        if (!newAbout.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newAbout.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!newAbout.background_gradient_from.trim()) {
            newErrors.background_gradient_from = 'La couleur de début du dégradé est obligatoire.';
        }

        if (!newAbout.background_gradient_via.trim()) {
            newErrors.background_gradient_via = 'La couleur intermédiaire du dégradé est obligatoire.';
        }

        if (!newAbout.background_gradient_to.trim()) {
            newErrors.background_gradient_to = 'La couleur de fin du dégradé est obligatoire.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);

        router.post('/admin/about', newAbout, {
            onSuccess: () => {
                closeAddModal();
                setNewAbout({
                    titre: "",
                    description: "",
                    background_gradient_from: "#3b82f6",
                    background_gradient_via: "#8b5cf6",
                    background_gradient_to: "#ec4899",
                });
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

    // Modifier un about
    const handleSaveEdit = () => {
        if (!editingAbout) return;

        // Validation côté client
        const newErrors: Record<string, string> = {};

        if (!editingAbout.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!editingAbout.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!editingAbout.background_gradient_from.trim()) {
            newErrors.background_gradient_from = 'La couleur de début du dégradé est obligatoire.';
        }

        if (!editingAbout.background_gradient_via.trim()) {
            newErrors.background_gradient_via = 'La couleur intermédiaire du dégradé est obligatoire.';
        }

        if (!editingAbout.background_gradient_to.trim()) {
            newErrors.background_gradient_to = 'La couleur de fin du dégradé est obligatoire.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);

        const formData = {
            titre: editingAbout.titre,
            description: editingAbout.description,
            background_gradient_from: editingAbout.background_gradient_from,
            background_gradient_via: editingAbout.background_gradient_via,
            background_gradient_to: editingAbout.background_gradient_to,
        };

        router.put(`/admin/about/${editingAbout.id}`, formData, {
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

    // Supprimer un about
    const handleDeleteAbout = (id: number) => {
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
                router.delete(`/admin/about/${id}`, {
                    preserveScroll: true,
                });
            }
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
        router.get('/admin/about', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion de la Section About" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion de la Section About
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les sections about de votre site
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvelle Section
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {abouts.from} à {abouts.to} sur {abouts.total} section(s) about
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

                {/* Liste des sections about */}
                <div className="grid gap-6">
                    {abouts.data.map((about) => (
                        <div
                            key={about.id}
                            className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 ${
                                !about.is_active ? 'opacity-60' : 'hover:shadow-md'
                            }`}
                        >
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Contenu */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                                                {about.titre}
                                            </h3>
                                            <p className="text-gray-600 dark:text-gray-400 mt-2 line-clamp-3">
                                                {about.description}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 ml-4">
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                ID: {about.id}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            onClick={() => openEditModal(about)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Edit size={16} />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={() => handleDeleteAbout(about.id)}
                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Trash2 size={16} />
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                {abouts.total > abouts.per_page && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {abouts.current_page} sur {abouts.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(abouts.prev_page_url)}
                                disabled={!abouts.prev_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <ChevronLeft size={16} />
                                Précédent
                            </button>

                            {/* Numéros de page */}
                            <div className="flex gap-1">
                                {abouts.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(abouts.next_page_url)}
                                disabled={!abouts.next_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Suivant
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {abouts.data.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <span className="text-white text-2xl">i</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucune section about configurée
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre première section about pour présenter votre entreprise.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer la première section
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
                                            Ajouter une Nouvelle Section About
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer une nouvelle section about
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

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAbout.titre}
                                            onChange={(e) => {
                                                setNewAbout(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Titre principal de la section"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newAbout.description}
                                        onChange={(e) => {
                                            setNewAbout(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={6}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Description détaillée de la section..."
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de début *
                                        </label>
                                        <input
                                            type="color"
                                            value={newAbout.background_gradient_from}
                                            onChange={(e) => {
                                                setNewAbout(prev => ({ ...prev, background_gradient_from: e.target.value }));
                                                clearError('background_gradient_from');
                                            }}
                                            className={`w-full h-10 border rounded-lg cursor-pointer ${
                                                hasError('background_gradient_from')
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {hasError('background_gradient_from') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('background_gradient_from')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur intermédiaire *
                                        </label>
                                        <input
                                            type="color"
                                            value={newAbout.background_gradient_via}
                                            onChange={(e) => {
                                                setNewAbout(prev => ({ ...prev, background_gradient_via: e.target.value }));
                                                clearError('background_gradient_via');
                                            }}
                                            className={`w-full h-10 border rounded-lg cursor-pointer ${
                                                hasError('background_gradient_via')
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {hasError('background_gradient_via') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('background_gradient_via')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de fin *
                                        </label>
                                        <input
                                            type="color"
                                            value={newAbout.background_gradient_to}
                                            onChange={(e) => {
                                                setNewAbout(prev => ({ ...prev, background_gradient_to: e.target.value }));
                                                clearError('background_gradient_to');
                                            }}
                                            className={`w-full h-10 border rounded-lg cursor-pointer ${
                                                hasError('background_gradient_to')
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {hasError('background_gradient_to') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('background_gradient_to')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Aperçu du dégradé */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Aperçu du dégradé
                                    </label>
                                    <div
                                        className="w-full h-20 rounded-lg border border-gray-300 dark:border-gray-600"
                                        style={{
                                            background: `linear-gradient(to right, ${newAbout.background_gradient_from}, ${newAbout.background_gradient_via}, ${newAbout.background_gradient_to})`
                                        }}
                                    ></div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddAbout}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter la section'}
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
            {isEditingModalOpen && editingAbout && (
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
                                            Modifier la Section About
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations de la section about existante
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

                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={editingAbout.titre}
                                            onChange={(e) => {
                                                setEditingAbout(prev => prev ? { ...prev, titre: e.target.value } : null);
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={editingAbout.description}
                                        onChange={(e) => {
                                            setEditingAbout(prev => prev ? { ...prev, description: e.target.value } : null);
                                            clearError('description');
                                        }}
                                        rows={6}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de début *
                                        </label>
                                        <input
                                            type="color"
                                            value={editingAbout.background_gradient_from}
                                            onChange={(e) => {
                                                setEditingAbout(prev => prev ? { ...prev, background_gradient_from: e.target.value } : null);
                                                clearError('background_gradient_from');
                                            }}
                                            className={`w-full h-10 border rounded-lg cursor-pointer ${
                                                hasError('background_gradient_from')
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {hasError('background_gradient_from') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('background_gradient_from')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur intermédiaire *
                                        </label>
                                        <input
                                            type="color"
                                            value={editingAbout.background_gradient_via}
                                            onChange={(e) => {
                                                setEditingAbout(prev => prev ? { ...prev, background_gradient_via: e.target.value } : null);
                                                clearError('background_gradient_via');
                                            }}
                                            className={`w-full h-10 border rounded-lg cursor-pointer ${
                                                hasError('background_gradient_via')
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {hasError('background_gradient_via') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('background_gradient_via')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de fin *
                                        </label>
                                        <input
                                            type="color"
                                            value={editingAbout.background_gradient_to}
                                            onChange={(e) => {
                                                setEditingAbout(prev => prev ? { ...prev, background_gradient_to: e.target.value } : null);
                                                clearError('background_gradient_to');
                                            }}
                                            className={`w-full h-10 border rounded-lg cursor-pointer ${
                                                hasError('background_gradient_to')
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {hasError('background_gradient_to') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('background_gradient_to')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Aperçu du dégradé */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Aperçu du dégradé
                                    </label>
                                    <div
                                        className="w-full h-20 rounded-lg border border-gray-300 dark:border-gray-600"
                                        style={{
                                            background: `linear-gradient(to right, ${editingAbout.background_gradient_from}, ${editingAbout.background_gradient_via}, ${editingAbout.background_gradient_to})`
                                        }}
                                    ></div>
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
                                        Fermer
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
