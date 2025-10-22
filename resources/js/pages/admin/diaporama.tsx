import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Diaporama',
        href: '/admin/diaporama',
    },
];

interface Slide {
    id: number;
    image: string;
    titre: string;
    text_evidence: string;
    description: string;
    button1_text: string;
    button2_text: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: Slide[];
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
    slides: PaginationData;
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

export default function DiaporamaAdmin() {
    const { props } = usePage<PageProps>();
    const { slides: initialSlides, flash, errors: serverErrors = {}, filters } = props;

    const [slides, setSlides] = useState<PaginationData>(initialSlides);
    const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
    const [newSlide, setNewSlide] = useState({
        image: null as File | null,
        titre: "",
        text_evidence: "",
        description: "",
        button1_text: "",
        button2_text: "",
        is_active: true
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Mettre à jour les slides quand les props changent
    useEffect(() => {
        setSlides(initialSlides);
    }, [initialSlides]);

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
            // Effacer les erreurs après un succès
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

    // Gérer la sélection d'image
    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewSlide(prev => ({ ...prev, image: file }));
            clearError('image');

            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Gérer la sélection d'image pour l'édition
    const handleEditingImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewSlide(prev => ({ ...prev, image: file }));
            clearError('image');

            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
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
        setNewSlide({
            image: null,
            titre: "",
            text_evidence: "",
            description: "",
            button1_text: "",
            button2_text: "",
            is_active: true
        });
        setImagePreview(null);
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (slide: Slide) => {
        setEditingSlide(slide);
        setIsEditingModalOpen(true);
        setImagePreview(null);
        setErrors({});
        // Initialiser les données d'édition
        setNewSlide({
            image: null,
            titre: slide.titre,
            text_evidence: slide.text_evidence,
            description: slide.description,
            button1_text: slide.button1_text,
            button2_text: slide.button2_text,
            is_active: slide.is_active
        });
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingSlide(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Ajouter un nouveau slide
    const handleAddSlide = () => {
        // Validation côté client pour s'assurer que tous les champs requis sont remplis
        const newErrors: Record<string, string> = {};

        if (!newSlide.image) {
            newErrors.image = 'L\'image est obligatoire.';
        }

        if (!newSlide.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newSlide.text_evidence.trim()) {
            newErrors.text_evidence = 'Le texte en évidence est obligatoire.';
        }

        if (!newSlide.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!newSlide.button1_text.trim()) {
            newErrors.button1_text = 'Le texte du bouton 1 est obligatoire.';
        }

        if (!newSlide.button2_text.trim()) {
            newErrors.button2_text = 'Le texte du bouton 2 est obligatoire.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('image', newSlide.image!);
        formData.append('titre', newSlide.titre);
        formData.append('text_evidence', newSlide.text_evidence);
        formData.append('description', newSlide.description);
        formData.append('button1_text', newSlide.button1_text);
        formData.append('button2_text', newSlide.button2_text);
        formData.append('is_active', newSlide.is_active ? '1' : '0');

        router.post('/admin/diaporama', formData, {
            onSuccess: () => {
                closeAddModal();
                setNewSlide({
                    image: null,
                    titre: "",
                    text_evidence: "",
                    description: "",
                    button1_text: "",
                    button2_text: "",
                    is_active: true
                });
                setImagePreview(null);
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

    // Modifier un slide
    const handleSaveEdit = () => {
        if (!editingSlide) return;

        // Validation côté client
        const newErrors: Record<string, string> = {};

        if (!newSlide.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newSlide.text_evidence.trim()) {
            newErrors.text_evidence = 'Le texte en évidence est obligatoire.';
        }

        if (!newSlide.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!newSlide.button1_text.trim()) {
            newErrors.button1_text = 'Le texte du bouton 1 est obligatoire.';
        }

        if (!newSlide.button2_text.trim()) {
            newErrors.button2_text = 'Le texte du bouton 2 est obligatoire.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();

        // Si une nouvelle image a été sélectionnée, l'ajouter
        if (newSlide.image) {
            formData.append('image', newSlide.image);
        }

        formData.append('titre', newSlide.titre);
        formData.append('text_evidence', newSlide.text_evidence);
        formData.append('description', newSlide.description);
        formData.append('button1_text', newSlide.button1_text);
        formData.append('button2_text', newSlide.button2_text);
        formData.append('is_active', newSlide.is_active ? '1' : '0');
        formData.append('_method', 'PUT');

        router.post(`/admin/diaporama/${editingSlide.id}`, formData, {
            onSuccess: () => {
                closeEditModal();
                setNewSlide({
                    image: null,
                    titre: "",
                    text_evidence: "",
                    description: "",
                    button1_text: "",
                    button2_text: "",
                    is_active: true
                });
                setImagePreview(null);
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

    // Supprimer un slide
    const handleDeleteSlide = (id: number) => {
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
                router.delete(`/admin/diaporama/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    // Toggle activation
    const toggleSlideActive = (id: number) => {
        router.patch(`/admin/diaporama/${id}/toggle-active`, {}, {
            preserveScroll: true,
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
        router.get('/admin/diaporama', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Obtenir l'URL complète de l'image
    const getImageUrl = (imagePath: string) => {
        return `http://localhost:8000/${imagePath}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion du Diaporama" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion du Diaporama
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les slides de votre page d'accueil
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouveau Slide
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {slides.from} à {slides.to} sur {slides.total} slide(s)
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

                {/* Liste des slides */}
                <div className="grid gap-6">
                    {slides.data.map((slide) => (
                        <div
                            key={slide.id}
                            className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 ${
                                !slide.is_active ? 'opacity-60' : 'hover:shadow-md'
                            }`}
                        >
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Image */}
                                <div className="flex-shrink-0 w-full lg:w-80 h-48 lg:h-64">
                                    {slide.image ? (
                                        <img
                                            src={getImageUrl(slide.image)}
                                            alt={slide.titre}
                                            className="w-full h-full object-cover rounded-lg shadow-sm"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
                                            <div className="text-center">
                                                <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                                                <span className="text-gray-500 dark:text-gray-400 text-sm">Aucune image</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Contenu */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                                                {slide.titre}
                                            </h3>
                                            <p className="text-orange-500 font-medium text-lg mt-1">
                                                {slide.text_evidence}
                                            </p>
                                            <p className="text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                                                {slide.description}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 ml-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                slide.is_active
                                                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800'
                                                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800'
                                            }`}>
                                                {slide.is_active ? '🟢 Actif' : '🔴 Inactif'}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                ID: {slide.id}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-3 mb-6">
                                        <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-400 px-3 py-2 rounded-lg text-sm font-medium border border-blue-200 dark:border-blue-800">
                                            {slide.button1_text}
                                        </span>
                                        <span className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 dark:border-gray-600">
                                            {slide.button2_text}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            onClick={() => openEditModal(slide)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Edit size={16} />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={() => toggleSlideActive(slide.id)}
                                            className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm ${
                                                slide.is_active
                                                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                                    : 'bg-green-600 hover:bg-green-700 text-white'
                                            }`}
                                        >
                                            {slide.is_active ? 'Désactiver' : 'Activer'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSlide(slide.id)}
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
                {slides.total > slides.per_page && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {slides.current_page} sur {slides.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(slides.prev_page_url)}
                                disabled={!slides.prev_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <ChevronLeft size={16} />
                                Précédent
                            </button>

                            {/* Numéros de page */}
                            <div className="flex gap-1">
                                {slides.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(slides.next_page_url)}
                                disabled={!slides.next_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Suivant
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {slides.data.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <ImageIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun slide configuré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre premier slide pour l'afficher sur la page d'accueil.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le premier slide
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
                                            Ajouter un Nouveau Slide
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouveau slide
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

                                {/* Upload d'image */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Image du slide *
                                    </label>
                                    <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-300 cursor-pointer ${
                                        hasError('image')
                                            ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-gray-50 dark:bg-gray-700'
                                    }`}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageSelect}
                                            className="hidden"
                                            id="image-upload"
                                        />
                                        <label htmlFor="image-upload" className="cursor-pointer">
                                            {imagePreview ? (
                                                <div className="relative">
                                                    <img
                                                        src={imagePreview}
                                                        alt="Preview"
                                                        className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer l'image
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-8">
                                                    <ImageIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                        <span className="font-semibold">Cliquez pour uploader</span>
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-500">
                                                        PNG, JPG, GIF, WEBP (MAX. 2MB)
                                                    </p>
                                                </div>
                                            )}
                                        </label>
                                    </div>
                                    {hasError('image') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('image')}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.titre}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Titre principal du slide"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Texte en évidence *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.text_evidence}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, text_evidence: e.target.value }));
                                                clearError('text_evidence');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('text_evidence')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Texte mis en avant"
                                        />
                                        {hasError('text_evidence') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('text_evidence')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bouton 1 *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.button1_text}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, button1_text: e.target.value }));
                                                clearError('button1_text');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('button1_text')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Texte du premier bouton"
                                        />
                                        {hasError('button1_text') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('button1_text')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bouton 2 *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.button2_text}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, button2_text: e.target.value }));
                                                clearError('button2_text');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('button2_text')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Texte du deuxième bouton"
                                        />
                                        {hasError('button2_text') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('button2_text')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newSlide.description}
                                        onChange={(e) => {
                                            setNewSlide(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={4}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Description détaillée du slide..."
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        checked={newSlide.is_active}
                                        onChange={(e) => setNewSlide(prev => ({ ...prev, is_active: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor="is_active" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                        Slide actif
                                    </label>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddSlide}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter le slide'}
                                </button>
                                <button
                                    onClick={closeAddModal}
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

            {/* Modal d'édition */}
            {isEditingModalOpen && editingSlide && (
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
                                            Modifier le Slide
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations du slide existant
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

                                {/* Upload d'image */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Nouvelle image (optionnel)
                                    </label>
                                    <div className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors duration-300 cursor-pointer ${
                                        hasError('image')
                                            ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-gray-50 dark:bg-gray-700'
                                    }`}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleEditingImageSelect}
                                            className="hidden"
                                            id="edit-image-upload"
                                        />
                                        <label htmlFor="edit-image-upload" className="cursor-pointer">
                                            {imagePreview ? (
                                                <div className="relative">
                                                    <img
                                                        src={imagePreview}
                                                        alt="Preview"
                                                        className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer l'image
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-4">
                                                    <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" />
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        Cliquer pour changer l'image
                                                    </p>
                                                </div>
                                            )}
                                        </label>
                                    </div>
                                    {hasError('image') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('image')}
                                        </p>
                                    )}
                                    {editingSlide.image && (
                                        <div className="mt-3">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Image actuelle :</p>
                                            <img
                                                src={getImageUrl(editingSlide.image)}
                                                alt="Current"
                                                className="w-32 h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.titre}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, titre: e.target.value }));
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
                                            Texte en évidence *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.text_evidence}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, text_evidence: e.target.value }));
                                                clearError('text_evidence');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('text_evidence')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('text_evidence') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('text_evidence')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bouton 1 *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.button1_text}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, button1_text: e.target.value }));
                                                clearError('button1_text');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('button1_text')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('button1_text') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('button1_text')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bouton 2 *
                                        </label>
                                        <input
                                            type="text"
                                            value={newSlide.button2_text}
                                            onChange={(e) => {
                                                setNewSlide(prev => ({ ...prev, button2_text: e.target.value }));
                                                clearError('button2_text');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('button2_text')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('button2_text') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('button2_text')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newSlide.description}
                                        onChange={(e) => {
                                            setNewSlide(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={3}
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
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="edit_is_active"
                                        checked={newSlide.is_active}
                                        onChange={(e) => setNewSlide(prev => ({ ...prev, is_active: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor="edit_is_active" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                        Slide actif
                                    </label>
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
