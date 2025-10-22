import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, ChevronLeft, ChevronRight, List } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Services du Secrétariat',
        href: '/admin/secretariat/services',
    },
];

interface Service {
    id: number;
    titre: string;
    description: string;
    details: string[];
    ordre_affichage: number;
    est_actif: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: Service[];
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
    services: PaginationData;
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

export default function SecretariatServicesAdmin() {
    const { props } = usePage<PageProps>();
    const { services: initialServices, flash, errors: serverErrors = {}, filters } = props;

    const [services, setServices] = useState<PaginationData>(initialServices);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [newService, setNewService] = useState({
        titre: "",
        description: "",
        details: [""],
        ordre_affichage: 0,
        est_actif: true
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Synchroniser les services avec les props
    useEffect(() => {
        setServices(initialServices);
    }, [initialServices]);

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

    // Gérer les détails
    const addDetail = () => {
        setNewService(prev => ({
            ...prev,
            details: [...prev.details, ""]
        }));
    };

    const removeDetail = (index: number) => {
        if (newService.details.length > 1) {
            setNewService(prev => ({
                ...prev,
                details: prev.details.filter((_, i) => i !== index)
            }));
        }
    };

    const updateDetail = (index: number, value: string) => {
        setNewService(prev => ({
            ...prev,
            details: prev.details.map((d, i) => i === index ? value : d)
        }));
        clearError('details');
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

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newService.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newService.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (newService.details.some(d => !d.trim())) {
            newErrors.details = 'Tous les détails doivent être renseignés.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return false;
        }

        return true;
    };

    // Ouvrir le modal d'ajout
    const openAddModal = () => {
        setIsAddingModalOpen(true);
        clearAllErrors();
        setNewService({
            titre: "",
            description: "",
            details: [""],
            ordre_affichage: 0,
            est_actif: true
        });
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (service: Service) => {
        setEditingService(service);
        setNewService({
            titre: service.titre,
            description: service.description,
            details: [...service.details],
            ordre_affichage: service.ordre_affichage,
            est_actif: service.est_actif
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
        router.get('/admin/secretariat/services', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ajouter un nouveau service
    const handleAddService = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('titre', newService.titre);
        formData.append('description', newService.description);
        newService.details.forEach((detail, index) => {
            formData.append(`details[${index}]`, detail);
        });
        formData.append('ordre_affichage', newService.ordre_affichage.toString());
        formData.append('est_actif', newService.est_actif ? '1' : '0');

        router.post('/admin/secretariat/services', formData, {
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

        const formData = new FormData();
        formData.append('titre', newService.titre);
        formData.append('description', newService.description);
        newService.details.forEach((detail, index) => {
            formData.append(`details[${index}]`, detail);
        });
        formData.append('ordre_affichage', newService.ordre_affichage.toString());
        formData.append('est_actif', newService.est_actif ? '1' : '0');
        formData.append('_method', 'PUT');

        router.post(`/admin/secretariat/services/${editingService.id}`, formData, {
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
            text: "Vous ne pourrez pas annuler cette action!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/secretariat/services/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    // Toggle activation
    const toggleServiceActive = (id: number) => {
        router.patch(`/admin/secretariat/services/${id}/toggle-active`, {}, {
            preserveScroll: true,
        });
    };

    // Tronquer le texte pour l'affichage dans le tableau
    const truncateText = (text: string, maxLength: number = 50) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Services du Secrétariat" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Services du Secrétariat
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les services proposés par le secrétariat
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

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {services.from} à {services.to} sur {services.total} service(s)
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

                {/* Tableau des services */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Service
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Description
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Détails
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Ordre
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Date de création
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                                {services.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <List className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucun service trouvé</p>
                                                <p className="text-sm">Commencez par ajouter votre premier service</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    services.data.map((service) => (
                                        <tr
                                            key={service.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                                                        <List size={20} className="text-blue-600 dark:text-blue-400" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900 dark:text-white">
                                                            {service.titre}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            ID: {service.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="max-w-xs">
                                                    <div className="text-sm text-gray-900 dark:text-white font-medium mb-1">
                                                        {truncateText(service.titre, 30)}
                                                    </div>
                                                    <div className="text-xs text-gray-600 dark:text-gray-400">
                                                        {truncateText(service.description, 80)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="max-w-xs">
                                                    {service.details.slice(0, 2).map((detail, index) => (
                                                        <div key={index} className="flex items-start gap-2 mb-1">
                                                            <span className="flex-shrink-0 w-4 h-4 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                                                                {index + 1}
                                                            </span>
                                                            <span className="text-xs text-gray-600 dark:text-gray-400">
                                                                {truncateText(detail, 40)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                    {service.details.length > 2 && (
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            +{service.details.length - 2} autres détails
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300">
                                                    {service.ordre_affichage}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    service.est_actif
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                                }`}>
                                                    {service.est_actif ? 'Actif' : 'Inactif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-gray-900 dark:text-white text-sm">
                                                    {new Date(service.created_at).toLocaleDateString('fr-FR')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(service)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Modifier"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => toggleServiceActive(service.id)}
                                                        className={`p-2 rounded-lg transition-colors duration-200 ${
                                                            service.est_actif
                                                                ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                                                : 'bg-green-600 hover:bg-green-700 text-white'
                                                        }`}
                                                        title={service.est_actif ? 'Désactiver' : 'Activer'}
                                                    >
                                                        {service.est_actif ? '🔴' : '🟢'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteService(service.id)}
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

                {/* Pagination */}
                {services.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {services.current_page} sur {services.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(services.prev_page_url)}
                                disabled={!services.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    services.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {services.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(services.next_page_url)}
                                disabled={!services.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    services.next_page_url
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

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="lg:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre du service *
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
                                            placeholder="Titre du service"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="lg:col-span-2">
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

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Ordre d'affichage *
                                        </label>
                                        <input
                                            type="number"
                                            value={newService.ordre_affichage}
                                            onChange={(e) => {
                                                setNewService(prev => ({ ...prev, ordre_affichage: parseInt(e.target.value) || 0 }));
                                                clearError('ordre_affichage');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('ordre_affichage')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            min="0"
                                        />
                                        {hasError('ordre_affichage') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('ordre_affichage')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Détails du service */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Détails du service *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addDetail}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            + Ajouter un détail
                                        </button>
                                    </div>
                                    {newService.details.map((detail, index) => (
                                        <div key={index} className="flex gap-2 mb-3">
                                            <div className="flex items-start gap-3 flex-1">
                                                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-medium mt-2">
                                                    {index + 1}
                                                </span>
                                                <textarea
                                                    value={detail}
                                                    onChange={(e) => updateDetail(index, e.target.value)}
                                                    rows={2}
                                                    className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                        hasError('details')
                                                            ? 'border-red-500 focus:border-red-500'
                                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                    }`}
                                                    placeholder={`Détail ${index + 1} du service...`}
                                                />
                                            </div>
                                            {newService.details.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeDetail(index)}
                                                    className="px-3 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors mt-2"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {hasError('details') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('details')}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="est_actif"
                                        checked={newService.est_actif}
                                        onChange={(e) => setNewService(prev => ({ ...prev, est_actif: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor="est_actif" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                        Service actif
                                    </label>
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

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="lg:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre du service *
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
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="lg:col-span-2">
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
                                        />
                                        {hasError('description') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('description')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Ordre d'affichage *
                                        </label>
                                        <input
                                            type="number"
                                            value={newService.ordre_affichage}
                                            onChange={(e) => {
                                                setNewService(prev => ({ ...prev, ordre_affichage: parseInt(e.target.value) || 0 }));
                                                clearError('ordre_affichage');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('ordre_affichage')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            min="0"
                                        />
                                        {hasError('ordre_affichage') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('ordre_affichage')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Détails en édition */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Détails du service *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addDetail}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            + Ajouter un détail
                                        </button>
                                    </div>
                                    {newService.details.map((detail, index) => (
                                        <div key={index} className="flex gap-2 mb-3">
                                            <div className="flex items-start gap-3 flex-1">
                                                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-medium mt-2">
                                                    {index + 1}
                                                </span>
                                                <textarea
                                                    value={detail}
                                                    onChange={(e) => updateDetail(index, e.target.value)}
                                                    rows={2}
                                                    className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                        hasError('details')
                                                            ? 'border-red-500 focus:border-red-500'
                                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                    }`}
                                                />
                                            </div>
                                            {newService.details.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeDetail(index)}
                                                    className="px-3 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors mt-2"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {hasError('details') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('details')}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="edit_est_actif"
                                        checked={newService.est_actif}
                                        onChange={(e) => setNewService(prev => ({ ...prev, est_actif: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor="edit_est_actif" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                        Service actif
                                    </label>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleSaveEdit}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Mise à jour...' : 'Mettre à jour le service'}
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
