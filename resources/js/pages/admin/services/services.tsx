import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, ListChecks, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Services',
        href: '/admin/services',
    },
];

interface Service {
    id: number;
    titre: string;
    description: string;
    fonctionalites: string[] | string;
    created_at: string;
    updated_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PageProps {
    services: {
        data: Service[];
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
        links: PaginationLink[];
    };
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export default function ServicesAdmin() {
    const { props } = usePage<PageProps>();
    const { services: initialServices, flash, errors: serverErrors = {} } = props;

    const [services, setServices] = useState<Service[]>([]);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [newService, setNewService] = useState({
        titre: "",
        description: "",
        fonctionalites: [""]
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Fonction pour parser les fonctionnalités
    const parseFonctionalites = (fonctionalites: string[] | string): string[] => {
        if (Array.isArray(fonctionalites)) {
            return fonctionalites;
        }
        if (typeof fonctionalites === 'string') {
            try {
                const parsed = JSON.parse(fonctionalites);
                return Array.isArray(parsed) ? parsed : [];
            } catch (error) {
                console.error('Erreur parsing JSON:', error);
                return [];
            }
        }
        return [];
    };

    // Préparer les services avec les fonctionnalités parsées
    useEffect(() => {
        const preparedServices = initialServices.data.map(service => ({
            ...service,
            fonctionalites: parseFonctionalites(service.fonctionalites)
        }));
        setServices(preparedServices);
    }, [initialServices.data]);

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

    // Navigation de pagination
    const handlePagination = (url: string | null) => {
        if (url) {
            router.visit(url, {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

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
        setNewService({
            titre: "",
            description: "",
            fonctionalites: [""]
        });
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (service: Service) => {
        setEditingService({
            ...service,
            fonctionalites: parseFonctionalites(service.fonctionalites)
        });
        // S'assurer qu'il y a au moins une fonctionnalité
        const fonctionalites = parseFonctionalites(service.fonctionalites);
        const safeFonctionalites = fonctionalites.length > 0 ? [...fonctionalites] : [""];

        setNewService({
            titre: service.titre,
            description: service.description,
            fonctionalites: safeFonctionalites
        });
        setIsEditingModalOpen(true);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingService(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Ajouter une nouvelle fonctionnalité
    const addFonctionnalite = (isEditing: boolean = false) => {
        setNewService(prev => ({
            ...prev,
            fonctionalites: [...prev.fonctionalites, ""]
        }));
        clearError('fonctionalites');
    };

    // Mettre à jour une fonctionnalité
    const updateFonctionnalite = (index: number, value: string, isEditing: boolean = false) => {
        setNewService(prev => ({
            ...prev,
            fonctionalites: prev.fonctionalites.map((fonctionalite, i) => i === index ? value : fonctionalite)
        }));
        clearError('fonctionalites');
        clearError(`fonctionalites.${index}`);
    };

    // Supprimer une fonctionnalité
    const removeFonctionnalite = (index: number, isEditing: boolean = false) => {
        if (newService.fonctionalites.length > 1) {
            setNewService(prev => ({
                ...prev,
                fonctionalites: prev.fonctionalites.filter((_, i) => i !== index)
            }));
            clearError('fonctionalites');
            clearError(`fonctionalites.${index}`);
        }
    };

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newService.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newService.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        const filteredFonctionalites = newService.fonctionalites.filter(f => f.trim() !== "");
        if (filteredFonctionalites.length === 0) {
            newErrors.fonctionalites = 'Au moins une fonctionnalité est obligatoire.';
        }

        // Vérifier les fonctionnalités individuelles
        newService.fonctionalites.forEach((fonctionalite, index) => {
            if (!fonctionalite.trim() && filteredFonctionalites.length > 0) {
                newErrors[`fonctionalites.${index}`] = 'Cette fonctionnalité ne peut pas être vide.';
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return false;
        }

        return true;
    };

    // Ajouter un nouveau service
    const handleAddService = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = {
            titre: newService.titre,
            description: newService.description,
            fonctionalites: newService.fonctionalites.filter(f => f.trim() !== "")
        };

        router.post('/admin/services', formData, {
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

    // Modifier un service
    const handleSaveEdit = () => {
        if (!editingService) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = {
            titre: newService.titre,
            description: newService.description,
            fonctionalites: newService.fonctionalites.filter(f => f.trim() !== ""),
            _method: 'PUT'
        };

        router.post(`/admin/services/${editingService.id}`, formData, {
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

    // Supprimer un service
    const handleDeleteService = (id: number) => {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Cette action est irréversible! Le service sera définitivement supprimé.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/services/${id}`, {
                    preserveScroll: true,
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression du service',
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
            <Head title="Gestion des Services" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Services
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les services proposés par votre entreprise
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouveau Service
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage des services {initialServices.from} à {initialServices.to} sur {initialServices.total}
                    </div>
                </div>

                {/* Liste des services */}
                <div className="grid gap-6">
                    {services.map((service) => {
                        const fonctionalites = parseFonctionalites(service.fonctionalites);

                        return (
                            <div
                                key={service.id}
                                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                            >
                                <div className="flex flex-col gap-6">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                                {service.titre}
                                            </h3>
                                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                                                {service.description}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 ml-4">
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                ID: {service.id}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {new Date(service.created_at).toLocaleDateString('fr-FR')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Fonctionnalités */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <ListChecks size={18} className="text-blue-600 dark:text-blue-400" />
                                            <h4 className="font-medium text-gray-700 dark:text-gray-300">
                                                Fonctionnalités ({fonctionalites.length})
                                            </h4>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                            {fonctionalites.map((fonctionalite, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-3 py-2"
                                                >
                                                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                                        {fonctionalite}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <button
                                            onClick={() => openEditModal(service)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Edit size={16} />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={() => handleDeleteService(service.id)}
                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Trash2 size={16} />
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Pagination */}
                {initialServices.last_page > 1 && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {initialServices.current_page} sur {initialServices.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton Précédent */}
                            <button
                                onClick={() => handlePagination(initialServices.links[0].url)}
                                disabled={!initialServices.links[0].url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <ChevronLeft size={16} />
                                Précédent
                            </button>

                            {/* Numéros de page */}
                            <div className="flex gap-1">
                                {initialServices.links.slice(1, -1).map((link, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handlePagination(link.url)}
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

                            {/* Bouton Suivant */}
                            <button
                                onClick={() => handlePagination(initialServices.links[initialServices.links.length - 1].url)}
                                disabled={!initialServices.links[initialServices.links.length - 1].url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Suivant
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {services.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <ListChecks className="text-white" size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun service configuré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre premier service pour présenter vos offres.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le premier service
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
                                            Ajouter un Nouveau Service
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouveau service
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
                                            value={newService.titre}
                                            onChange={(e) => {
                                                setNewService(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Gardiennage Professionnel"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Description *
                                        </label>
                                        <textarea
                                            value={newService.description}
                                            onChange={(e) => {
                                                setNewService(prev => ({ ...prev, description: e.target.value }));
                                                clearError('description');
                                            }}
                                            rows={4}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('description')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Description détaillée du service..."
                                        />
                                        {hasError('description') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('description')}
                                            </p>
                                        )}
                                    </div>

                                    {/* Fonctionnalités */}
                                    <div>
                                        <div className="flex justify-between items-center mb-4">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Fonctionnalités *
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => addFonctionnalite(false)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                            >
                                                <Plus size={16} />
                                                Ajouter
                                            </button>
                                        </div>

                                        {hasError('fonctionalites') && (
                                            <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                                {getError('fonctionalites')}
                                            </p>
                                        )}

                                        <div className="space-y-3">
                                            {newService.fonctionalites.map((fonctionalite, index) => (
                                                <div key={index} className="flex gap-3 items-center">
                                                    <div className="flex-1">
                                                        <input
                                                            type="text"
                                                            value={fonctionalite}
                                                            onChange={(e) => updateFonctionnalite(index, e.target.value, false)}
                                                            placeholder="Ex: Surveillance 24h/24"
                                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                hasError(`fonctionalites.${index}`)
                                                                    ? 'border-red-500 focus:border-red-500'
                                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                            }`}
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFonctionnalite(index, false)}
                                                        disabled={newService.fonctionalites.length <= 1}
                                                        className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                        title="Supprimer"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                            * Au moins une fonctionnalité est requise
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddService}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter le service'}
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
            {isEditingModalOpen && editingService && (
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
                                            Modifier le Service
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations du service existant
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

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newService.titre}
                                            onChange={(e) => {
                                                setNewService(prev => ({ ...prev, titre: e.target.value }));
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

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Description *
                                        </label>
                                        <textarea
                                            value={newService.description}
                                            onChange={(e) => {
                                                setNewService(prev => ({ ...prev, description: e.target.value }));
                                                clearError('description');
                                            }}
                                            rows={4}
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

                                    {/* Fonctionnalités */}
                                    <div>
                                        <div className="flex justify-between items-center mb-4">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Fonctionnalités *
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => addFonctionnalite(true)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                            >
                                                <Plus size={16} />
                                                Ajouter
                                            </button>
                                        </div>

                                        {hasError('fonctionalites') && (
                                            <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                                {getError('fonctionalites')}
                                            </p>
                                        )}

                                        <div className="space-y-3">
                                            {newService.fonctionalites.map((fonctionalite, index) => (
                                                <div key={index} className="flex gap-3 items-center">
                                                    <div className="flex-1">
                                                        <input
                                                            type="text"
                                                            value={fonctionalite}
                                                            onChange={(e) => updateFonctionnalite(index, e.target.value, true)}
                                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                hasError(`fonctionalites.${index}`)
                                                                    ? 'border-red-500 focus:border-red-500'
                                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                            }`}
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFonctionnalite(index, true)}
                                                        disabled={newService.fonctionalites.length <= 1}
                                                        className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                        title="Supprimer"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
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
