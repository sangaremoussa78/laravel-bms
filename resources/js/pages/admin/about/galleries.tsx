import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'About',
        href: '/admin/about',
    },
    {
        title: 'Galleries',
        href: '/admin/about/galleries',
    },
];

interface Gallery {
    id: number;
    titre: string;
    soustitre: string;
    description: string;
    quote: string;
    gradient_from: string;
    gradient_to: string;
    visual_gradient_from: string;
    visual_gradient_to: string;
    visual_titre: string;
    commitments: string[];
    image: string;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: Gallery[];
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
    galleries: PaginationData;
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

export default function Galleries() {
    const { props } = usePage<PageProps>();
    const { galleries: initialGalleries, flash, errors: serverErrors = {}, filters } = props;

    const [galleries, setGalleries] = useState<PaginationData>(() => {
        if (initialGalleries && initialGalleries.data) {
            return initialGalleries;
        }
        return {
            data: [],
            current_page: 1,
            first_page_url: '',
            from: 0,
            last_page: 1,
            last_page_url: '',
            links: [],
            next_page_url: null,
            path: '',
            per_page: 10,
            prev_page_url: null,
            to: 0,
            total: 0
        };
    });

    const [editingGallery, setEditingGallery] = useState<Gallery | null>(null);
    const [newGallery, setNewGallery] = useState({
        image: null as File | null,
        titre: "",
        soustitre: "",
        description: "",
        quote: "",
        gradient_from: "orange-50",
        gradient_to: "red-50",
        visual_gradient_from: "orange-500",
        visual_gradient_to: "red-500",
        visual_titre: "",
        commitments: [""]
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Mettre à jour les galleries quand les props changent
    useEffect(() => {
        if (initialGalleries && initialGalleries.data) {
            setGalleries(initialGalleries);
        }
    }, [initialGalleries]);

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

    // Gérer la sélection d'image
    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewGallery(prev => ({ ...prev, image: file }));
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
        if (file && editingGallery) {
            setNewGallery(prev => ({ ...prev, image: file }));
            clearError('image');

            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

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
        setNewGallery({
            image: null,
            titre: "",
            soustitre: "",
            description: "",
            quote: "",
            gradient_from: "orange-50",
            gradient_to: "red-50",
            visual_gradient_from: "orange-500",
            visual_gradient_to: "red-500",
            visual_titre: "",
            commitments: [""]
        });
        setImagePreview(null);
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
        setImagePreview(null);
    };

    // Ouvrir le modal d'édition
    const openEditModal = (gallery: Gallery) => {
        setEditingGallery({ ...gallery });
        setNewGallery({
            image: null,
            titre: gallery.titre,
            soustitre: gallery.soustitre,
            description: gallery.description,
            quote: gallery.quote,
            gradient_from: gallery.gradient_from,
            gradient_to: gallery.gradient_to,
            visual_gradient_from: gallery.visual_gradient_from,
            visual_gradient_to: gallery.visual_gradient_to,
            visual_titre: gallery.visual_titre,
            commitments: gallery.commitments && gallery.commitments.length > 0 ? gallery.commitments : [""]
        });
        setIsEditingModalOpen(true);
        setImagePreview(null);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingGallery(null);
        setIsEditingModalOpen(false);
        setErrors({});
        setImagePreview(null);
    };

    // Ajouter une nouvelle gallery
    const handleAddGallery = () => {
        // Validation côté client
        const newErrors: Record<string, string> = {};

        if (!newGallery.image) {
            newErrors.image = 'L\'image est obligatoire.';
        }

        if (!newGallery.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newGallery.soustitre.trim()) {
            newErrors.soustitre = 'Le sous-titre est obligatoire.';
        }

        if (!newGallery.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!newGallery.quote.trim()) {
            newErrors.quote = 'La citation est obligatoire.';
        }

        if (!newGallery.visual_titre.trim()) {
            newErrors.visual_titre = 'Le titre visuel est obligatoire.';
        }

        const filteredCommitments = newGallery.commitments.filter(c => c.trim() !== "");
        if (filteredCommitments.length === 0) {
            newErrors.commitments = 'Au moins un engagement est obligatoire.';
        }

        // Vérifier les engagements individuels
        newGallery.commitments.forEach((commitment, index) => {
            if (!commitment.trim() && filteredCommitments.length > 0) {
                newErrors[`commitments.${index}`] = 'Cet engagement ne peut pas être vide.';
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('image', newGallery.image!);
        formData.append('titre', newGallery.titre);
        formData.append('soustitre', newGallery.soustitre);
        formData.append('description', newGallery.description);
        formData.append('quote', newGallery.quote);
        formData.append('gradient_from', newGallery.gradient_from);
        formData.append('gradient_to', newGallery.gradient_to);
        formData.append('visual_gradient_from', newGallery.visual_gradient_from);
        formData.append('visual_gradient_to', newGallery.visual_gradient_to);
        formData.append('visual_titre', newGallery.visual_titre);

        filteredCommitments.forEach((commitment, index) => {
            formData.append(`commitments[${index}]`, commitment);
        });

        router.post('/admin/about/galleries', formData, {
            onSuccess: () => {
                closeAddModal();
                setIsSubmitting(false);
                setErrors({});
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setErrors(errors);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            preserveScroll: true
        });
    };

    // Modifier une gallery
    const handleSaveEdit = () => {
        if (!editingGallery) return;

        // Validation côté client
        const newErrors: Record<string, string> = {};

        if (!newGallery.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newGallery.soustitre.trim()) {
            newErrors.soustitre = 'Le sous-titre est obligatoire.';
        }

        if (!newGallery.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!newGallery.quote.trim()) {
            newErrors.quote = 'La citation est obligatoire.';
        }

        if (!newGallery.visual_titre.trim()) {
            newErrors.visual_titre = 'Le titre visuel est obligatoire.';
        }

        const filteredCommitments = newGallery.commitments.filter(c => c.trim() !== "");
        if (filteredCommitments.length === 0) {
            newErrors.commitments = 'Au moins un engagement est obligatoire.';
        }

        // Vérifier les engagements individuels
        newGallery.commitments.forEach((commitment, index) => {
            if (!commitment.trim() && filteredCommitments.length > 0) {
                newErrors[`commitments.${index}`] = 'Cet engagement ne peut pas être vide.';
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();

        // Si une nouvelle image a été sélectionnée, l'ajouter
        if (newGallery.image) {
            formData.append('image', newGallery.image);
        }

        formData.append('titre', newGallery.titre);
        formData.append('soustitre', newGallery.soustitre);
        formData.append('description', newGallery.description);
        formData.append('quote', newGallery.quote);
        formData.append('gradient_from', newGallery.gradient_from);
        formData.append('gradient_to', newGallery.gradient_to);
        formData.append('visual_gradient_from', newGallery.visual_gradient_from);
        formData.append('visual_gradient_to', newGallery.visual_gradient_to);
        formData.append('visual_titre', newGallery.visual_titre);

        filteredCommitments.forEach((commitment, index) => {
            formData.append(`commitments[${index}]`, commitment);
        });

        formData.append('_method', 'PUT');

        router.post(`/admin/about/galleries/${editingGallery.id}`, formData, {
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

    // Supprimer une gallery
    const handleDeleteGallery = (id: number) => {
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
                router.delete(`/admin/about/galleries/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    // Gérer les commitments
    const addCommitment = (isEditing: boolean = false) => {
        if (isEditing) {
            setNewGallery(prev => ({
                ...prev,
                commitments: [...prev.commitments, ""]
            }));
        } else {
            setNewGallery(prev => ({
                ...prev,
                commitments: [...prev.commitments, ""]
            }));
        }
        clearError('commitments');
    };

    const removeCommitment = (index: number, isEditing: boolean = false) => {
        if (newGallery.commitments.length > 1) {
            setNewGallery(prev => ({
                ...prev,
                commitments: prev.commitments.filter((_, i) => i !== index)
            }));
            clearError('commitments');
            clearError(`commitments.${index}`);
        }
    };

    const updateCommitment = (index: number, value: string, isEditing: boolean = false) => {
        setNewGallery(prev => ({
            ...prev,
            commitments: prev.commitments.map((commitment, i) => i === index ? value : commitment)
        }));
        clearError('commitments');
        clearError(`commitments.${index}`);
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
        router.get('/admin/about/galleries', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Obtenir l'URL complète de l'image
    const getImageUrl = (imagePath: string) => {
        return `http://localhost:8000/${imagePath}`;
    };

    // Récupérer les données des galleries de manière sécurisée
    const galleryData = galleries?.data || [];
    const galleryLinks = galleries?.links || [];
    const galleryFrom = galleries?.from || 0;
    const galleryTo = galleries?.to || 0;
    const galleryTotal = galleries?.total || 0;
    const galleryPrevPageUrl = galleries?.prev_page_url || null;
    const galleryNextPageUrl = galleries?.next_page_url || null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Galleries" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Galleries
                        </h1>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvelle Gallery
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {galleryFrom} à {galleryTo} sur {galleryTotal} gallery(s)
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

                {/* Liste des galleries */}
                <div className="grid gap-6">
                    {galleryData.map((gallery) => (
                        <div
                            key={gallery.id}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                        >
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Image */}
                                <div className="flex-shrink-0">
                                    {gallery.image ? (
                                        <img
                                            src={getImageUrl(gallery.image)}
                                            alt={gallery.titre}
                                            className="w-48 h-48 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                                        />
                                    ) : (
                                        <div className="w-48 h-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
                                            <ImageIcon className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                                        </div>
                                    )}
                                </div>

                                {/* Contenu */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                                                {gallery.titre}
                                            </h3>
                                            <p className="text-gray-600 dark:text-gray-400 mt-1">
                                                {gallery.soustitre}
                                            </p>
                                            <div className="mt-3 space-y-2">
                                                <p className="text-gray-600 dark:text-gray-400 line-clamp-2">
                                                    {gallery.description}
                                                </p>
                                                <blockquote className="text-gray-500 dark:text-gray-400 italic border-l-4 border-gray-300 dark:border-gray-600 pl-3">
                                                    "{gallery.quote}"
                                                </blockquote>
                                            </div>

                                            {/* Commitments */}
                                            {gallery.commitments && gallery.commitments.length > 0 && (
                                                <div className="mt-3">
                                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                        Engagements:
                                                    </h4>
                                                    <ul className="list-disc list-inside space-y-1">
                                                        {gallery.commitments.map((commitment, index) => (
                                                            <li key={index} className="text-gray-600 dark:text-gray-400 text-sm">
                                                                {commitment}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-col items-end gap-2 ml-4">
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                ID: {gallery.id}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            onClick={() => openEditModal(gallery)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Edit size={16} />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={() => handleDeleteGallery(gallery.id)}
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
                {galleryTotal > galleries.per_page && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {galleries.current_page} sur {galleries.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(galleryPrevPageUrl)}
                                disabled={!galleryPrevPageUrl}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <ChevronLeft size={16} />
                                Précédent
                            </button>

                            {/* Numéros de page */}
                            <div className="flex gap-1">
                                {galleryLinks.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(galleryNextPageUrl)}
                                disabled={!galleryNextPageUrl}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Suivant
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {galleryData.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <ImageIcon className="text-white" size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucune gallery configurée
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre première gallery pour présenter vos réalisations.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer la première gallery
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
                                            Ajouter une Nouvelle Gallery
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer une nouvelle gallery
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
                                        Image de la gallery *
                                    </label>
                                    <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-300 cursor-pointer ${hasError('image')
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
                                            value={newGallery.titre}
                                            onChange={(e) => {
                                                setNewGallery(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            placeholder="Titre principal"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Sous-titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newGallery.soustitre}
                                            onChange={(e) => {
                                                setNewGallery(prev => ({ ...prev, soustitre: e.target.value }));
                                                clearError('soustitre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('soustitre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            placeholder="Sous-titre"
                                        />
                                        {hasError('soustitre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('soustitre')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newGallery.description}
                                        onChange={(e) => {
                                            setNewGallery(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        placeholder="Description..."
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Citation *
                                    </label>
                                    <textarea
                                        value={newGallery.quote}
                                        onChange={(e) => {
                                            setNewGallery(prev => ({ ...prev, quote: e.target.value }));
                                            clearError('quote');
                                        }}
                                        rows={2}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('quote')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        placeholder="Citation..."
                                    />
                                    {hasError('quote') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('quote')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Titre visuel *
                                    </label>
                                    <input
                                        type="text"
                                        value={newGallery.visual_titre}
                                        onChange={(e) => {
                                            setNewGallery(prev => ({ ...prev, visual_titre: e.target.value }));
                                            clearError('visual_titre');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('visual_titre')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        placeholder="Titre visuel"
                                    />
                                    {hasError('visual_titre') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('visual_titre')}
                                        </p>
                                    )}
                                </div>

                                {/* Commitments */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Engagements *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => addCommitment(false)}
                                            className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                                        >
                                            + Ajouter
                                        </button>
                                    </div>

                                    {hasError('commitments') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('commitments')}
                                        </p>
                                    )}

                                    <div className="space-y-2">
                                        {newGallery.commitments.map((commitment, index) => (
                                            <div key={index} className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={commitment}
                                                    onChange={(e) => updateCommitment(index, e.target.value, false)}
                                                    className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError(`commitments.${index}`)
                                                            ? 'border-red-500 focus:border-red-500'
                                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                    placeholder={`Engagement ${index + 1}`}
                                                />
                                                {newGallery.commitments.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeCommitment(index, false)}
                                                        className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddGallery}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter la gallery'}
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
            {isEditingModalOpen && editingGallery && (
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
                                            Modifier la Gallery
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations de la gallery existante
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

                                {/* Upload d'image pour l'édition */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Nouvelle image (optionnel)
                                    </label>
                                    <div className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors duration-300 cursor-pointer ${hasError('image')
                                            ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-gray-50 dark:bg-gray-700'
                                        }`}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleEditingImageSelect}
                                            className="hidden"
                                            id={`edit-image-${editingGallery.id}`}
                                        />
                                        <label htmlFor={`edit-image-${editingGallery.id}`} className="cursor-pointer">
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
                                    {editingGallery.image && (
                                        <div className="mt-3">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Image actuelle :</p>
                                            <img
                                                src={getImageUrl(editingGallery.image)}
                                                alt="Current"
                                                className="w-32 h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Informations principales */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newGallery.titre}
                                            onChange={(e) => {
                                                setNewGallery(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            placeholder="Titre principal"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Sous-titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newGallery.soustitre}
                                            onChange={(e) => {
                                                setNewGallery(prev => ({ ...prev, soustitre: e.target.value }));
                                                clearError('soustitre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('soustitre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            placeholder="Sous-titre"
                                        />
                                        {hasError('soustitre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('soustitre')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Description et Citation */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newGallery.description}
                                        onChange={(e) => {
                                            setNewGallery(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        placeholder="Description..."
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Citation *
                                    </label>
                                    <textarea
                                        value={newGallery.quote}
                                        onChange={(e) => {
                                            setNewGallery(prev => ({ ...prev, quote: e.target.value }));
                                            clearError('quote');
                                        }}
                                        rows={2}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('quote')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        placeholder="Citation..."
                                    />
                                    {hasError('quote') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('quote')}
                                        </p>
                                    )}
                                </div>

                                {/* Titre visuel */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Titre visuel *
                                    </label>
                                    <input
                                        type="text"
                                        value={newGallery.visual_titre}
                                        onChange={(e) => {
                                            setNewGallery(prev => ({ ...prev, visual_titre: e.target.value }));
                                            clearError('visual_titre');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError('visual_titre')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        placeholder="Titre visuel"
                                    />
                                    {hasError('visual_titre') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('visual_titre')}
                                        </p>
                                    )}
                                </div>

                                {/* Commitments */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Engagements *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => addCommitment(true)}
                                            className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                                        >
                                            + Ajouter
                                        </button>
                                    </div>

                                    {hasError('commitments') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('commitments')}
                                        </p>
                                    )}

                                    <div className="space-y-2">
                                        {newGallery.commitments.map((commitment, index) => (
                                            <div key={index} className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={commitment}
                                                    onChange={(e) => updateCommitment(index, e.target.value, true)}
                                                    className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${hasError(`commitments.${index}`)
                                                            ? 'border-red-500 focus:border-red-500'
                                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                    placeholder={`Engagement ${index + 1}`}
                                                />
                                                {newGallery.commitments.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeCommitment(index, true)}
                                                        className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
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
