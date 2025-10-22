import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, MapPin, Clock, User, Phone, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Annexes',
        href: '/admin/annexes',
    },
];

interface Annexe {
    id: number;
    nom: string;
    ville: string;
    adresse: string;
    telephone: string;
    manager: string;
    heures: string;
    color: string;
    urgence_24h: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: Annexe[];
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
    annexes: PaginationData;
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

// Options de couleurs prédéfinies
const COLOR_OPTIONS = [
    { value: 'from-blue-500 to-cyan-500', label: 'Bleu → Cyan', preview: 'bg-gradient-to-r from-blue-500 to-cyan-500' },
    { value: 'from-green-500 to-emerald-500', label: 'Vert → Émeraude', preview: 'bg-gradient-to-r from-green-500 to-emerald-500' },
    { value: 'from-orange-500 to-red-500', label: 'Orange → Rouge', preview: 'bg-gradient-to-r from-orange-500 to-red-500' },
    { value: 'from-purple-500 to-pink-500', label: 'Violet → Rose', preview: 'bg-gradient-to-r from-purple-500 to-pink-500' },
    { value: 'from-amber-500 to-yellow-500', label: 'Ambre → Jaune', preview: 'bg-gradient-to-r from-amber-500 to-yellow-500' },
    { value: 'from-indigo-500 to-blue-500', label: 'Indigo → Bleu', preview: 'bg-gradient-to-r from-indigo-500 to-blue-500' },
];

export default function AnnexesAdmin() {
    const { props } = usePage<PageProps>();
    const { annexes: initialAnnexes, flash, errors: serverErrors = {}, filters } = props;

    const [annexes, setAnnexes] = useState<PaginationData>(initialAnnexes);
    const [editingAnnexe, setEditingAnnexe] = useState<Annexe | null>(null);
    const [newAnnexe, setNewAnnexe] = useState({
        nom: "",
        ville: "",
        adresse: "",
        telephone: "",
        manager: "",
        heures: "",
        color: "from-blue-500 to-cyan-500",
        urgence_24h: false
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Synchroniser les annexes avec les props
    useEffect(() => {
        setAnnexes(initialAnnexes);
    }, [initialAnnexes]);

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

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newAnnexe.nom.trim()) {
            newErrors.nom = 'Le nom de l\'annexe est obligatoire.';
        }

        if (!newAnnexe.ville.trim()) {
            newErrors.ville = 'La ville est obligatoire.';
        }

        if (!newAnnexe.adresse.trim()) {
            newErrors.adresse = 'L\'adresse est obligatoire.';
        }

        if (!newAnnexe.telephone.trim()) {
            newErrors.telephone = 'Le téléphone est obligatoire.';
        }

        if (!newAnnexe.manager.trim()) {
            newErrors.manager = 'Le manager est obligatoire.';
        }

        if (!newAnnexe.heures.trim()) {
            newErrors.heures = 'Les horaires sont obligatoires.';
        }

        if (!newAnnexe.color.trim()) {
            newErrors.color = 'La couleur est obligatoire.';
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
        setNewAnnexe({
            nom: "",
            ville: "",
            adresse: "",
            telephone: "",
            manager: "",
            heures: "",
            color: "from-blue-500 to-cyan-500",
            urgence_24h: false
        });
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (annexe: Annexe) => {
        setEditingAnnexe(annexe);
        setNewAnnexe({
            nom: annexe.nom,
            ville: annexe.ville,
            adresse: annexe.adresse,
            telephone: annexe.telephone,
            manager: annexe.manager,
            heures: annexe.heures,
            color: annexe.color,
            urgence_24h: annexe.urgence_24h
        });
        setIsEditingModalOpen(true);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingAnnexe(null);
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
        router.get('/admin/annexes', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ajouter une nouvelle annexe
    const handleAddAnnexe = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        router.post('/admin/annexes', newAnnexe, {
            onSuccess: () => {
                closeAddModal();
                setNewAnnexe({
                    nom: "",
                    ville: "",
                    adresse: "",
                    telephone: "",
                    manager: "",
                    heures: "",
                    color: "from-blue-500 to-cyan-500",
                    urgence_24h: false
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

    // Modifier une annexe
    const handleSaveEdit = () => {
        if (!editingAnnexe) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = {
            ...newAnnexe,
            _method: 'POST'
        };

        router.post(`/admin/annexes/${editingAnnexe.id}`, formData, {
            onSuccess: () => {
                closeEditModal();
                setNewAnnexe({
                    nom: "",
                    ville: "",
                    adresse: "",
                    telephone: "",
                    manager: "",
                    heures: "",
                    color: "from-blue-500 to-cyan-500",
                    urgence_24h: false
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

    // Supprimer une annexe
    const handleDeleteAnnexe = (id: number) => {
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
                router.delete(`/admin/annexes/${id}`, {
                    preserveScroll: true,
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression de l\'annexe',
                            icon: 'error',
                            timer: 4000,
                        });
                    }
                });
            }
        });
    };

    // Formater le téléphone
    const formatTelephone = (phone: string) => {
        return phone.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    };

    // Tronquer le texte pour l'affichage dans le tableau
    const truncateText = (text: string, maxLength: number = 50) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Annexes" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Annexes
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les annexes de votre réseau national
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvelle Annexe
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {annexes.from} à {annexes.to} sur {annexes.total} annexe(s)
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

                {/* Tableau des annexes */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Annexe
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Localisation
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Manager
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Horaires
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Urgence 24h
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
                                {annexes.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <MapPin className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucune annexe trouvée</p>
                                                <p className="text-sm">Commencez par ajouter votre première annexe</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    annexes.data.map((annexe) => (
                                        <tr
                                            key={annexe.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-4 h-8 rounded-lg ${annexe.color}`}></div>
                                                    <div>
                                                        <div className="font-medium text-gray-900 dark:text-white">
                                                            {annexe.nom}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            ID: {annexe.id}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="max-w-xs">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <MapPin size={16} className="text-gray-400" />
                                                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                                                            {annexe.ville}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-600 dark:text-gray-400">
                                                        {truncateText(annexe.adresse, 60)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Phone size={16} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white text-sm">
                                                        {formatTelephone(annexe.telephone)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <User size={16} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white text-sm">
                                                        {annexe.manager}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Clock size={16} className="text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white text-sm">
                                                        {annexe.heures}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    annexe.urgence_24h
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                                        : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
                                                }`}>
                                                    {annexe.urgence_24h ? 'Oui' : 'Non'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-gray-900 dark:text-white text-sm">
                                                    {new Date(annexe.created_at).toLocaleDateString('fr-FR')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(annexe)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Modifier"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAnnexe(annexe.id)}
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
                {annexes.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {annexes.current_page} sur {annexes.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(annexes.prev_page_url)}
                                disabled={!annexes.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    annexes.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {annexes.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(annexes.next_page_url)}
                                disabled={!annexes.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    annexes.next_page_url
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
                                            Ajouter une Nouvelle Annexe
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer une nouvelle annexe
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
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom de l'annexe *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.nom}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Siège Principal"
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Ville *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.ville}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, ville: e.target.value }));
                                                clearError('ville');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('ville')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Abidjan, Plateau"
                                        />
                                        {hasError('ville') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('ville')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="lg:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Adresse complète *
                                        </label>
                                        <textarea
                                            value={newAnnexe.adresse}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, adresse: e.target.value }));
                                                clearError('adresse');
                                            }}
                                            rows={3}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('adresse')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Tour BMS, Avenue Chardy, Immeuble Prestige"
                                        />
                                        {hasError('adresse') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('adresse')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.telephone}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, telephone: e.target.value }));
                                                clearError('telephone');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('telephone')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: +225 27 20 21 22 23"
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Manager *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.manager}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, manager: e.target.value }));
                                                clearError('manager');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('manager')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: M. Koné Ahmed"
                                        />
                                        {hasError('manager') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('manager')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Horaires *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.heures}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, heures: e.target.value }));
                                                clearError('heures');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('heures')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: 24h/24 - 7j/7"
                                        />
                                        {hasError('heures') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('heures')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur du dégradé *
                                        </label>
                                        <select
                                            value={newAnnexe.color}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, color: e.target.value }));
                                                clearError('color');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('color')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {COLOR_OPTIONS.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="mt-2 flex gap-2">
                                            {COLOR_OPTIONS.map((option) => (
                                                <div
                                                    key={option.value}
                                                    className={`w-6 h-6 rounded cursor-pointer border-2 ${
                                                        newAnnexe.color === option.value
                                                        ? 'border-blue-500'
                                                        : 'border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        setNewAnnexe(prev => ({ ...prev, color: option.value }));
                                                        clearError('color');
                                                    }}
                                                >
                                                    <div className={`w-full h-full rounded ${option.preview}`}></div>
                                                </div>
                                            ))}
                                        </div>
                                        {hasError('color') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('color')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="urgence_24h"
                                            checked={newAnnexe.urgence_24h}
                                            onChange={(e) => setNewAnnexe(prev => ({ ...prev, urgence_24h: e.target.checked }))}
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                        <label htmlFor="urgence_24h" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Service urgence 24h/24
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddAnnexe}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter l\'annexe'}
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
            {isEditingModalOpen && editingAnnexe && (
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
                                            Modifier l'Annexe
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations de l'annexe existante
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
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom de l'annexe *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.nom}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Siège Principal"
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Ville *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.ville}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, ville: e.target.value }));
                                                clearError('ville');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('ville')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Abidjan, Plateau"
                                        />
                                        {hasError('ville') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('ville')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="lg:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Adresse complète *
                                        </label>
                                        <textarea
                                            value={newAnnexe.adresse}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, adresse: e.target.value }));
                                                clearError('adresse');
                                            }}
                                            rows={3}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('adresse')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Tour BMS, Avenue Chardy, Immeuble Prestige"
                                        />
                                        {hasError('adresse') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('adresse')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.telephone}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, telephone: e.target.value }));
                                                clearError('telephone');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('telephone')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: +225 27 20 21 22 23"
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Manager *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.manager}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, manager: e.target.value }));
                                                clearError('manager');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('manager')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: M. Koné Ahmed"
                                        />
                                        {hasError('manager') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('manager')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Horaires *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAnnexe.heures}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, heures: e.target.value }));
                                                clearError('heures');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('heures')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: 24h/24 - 7j/7"
                                        />
                                        {hasError('heures') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('heures')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur du dégradé *
                                        </label>
                                        <select
                                            value={newAnnexe.color}
                                            onChange={(e) => {
                                                setNewAnnexe(prev => ({ ...prev, color: e.target.value }));
                                                clearError('color');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('color')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {COLOR_OPTIONS.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="mt-2 flex gap-2">
                                            {COLOR_OPTIONS.map((option) => (
                                                <div
                                                    key={option.value}
                                                    className={`w-6 h-6 rounded cursor-pointer border-2 ${
                                                        newAnnexe.color === option.value
                                                        ? 'border-blue-500'
                                                        : 'border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        setNewAnnexe(prev => ({ ...prev, color: option.value }));
                                                        clearError('color');
                                                    }}
                                                >
                                                    <div className={`w-full h-full rounded ${option.preview}`}></div>
                                                </div>
                                            ))}
                                        </div>
                                        {hasError('color') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('color')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id="edit_urgence_24h"
                                            checked={newAnnexe.urgence_24h}
                                            onChange={(e) => setNewAnnexe(prev => ({ ...prev, urgence_24h: e.target.checked }))}
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                        <label htmlFor="edit_urgence_24h" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Service urgence 24h/24
                                        </label>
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
                                    {isSubmitting ? 'Mise à jour...' : 'Mettre à jour l\'annexe'}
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
