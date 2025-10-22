import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, X, Star, User, Calendar, ListChecks, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Témoignages',
        href: '/admin/testimonials',
    },
];

interface Client {
    id: number;
    nom: string;
    titre: string;
    entreprise: string;
    secteur: string;
}

interface Testimonial {
    id: number;
    client_id: number;
    rating: number;
    text: string;
    resultats: string[];
    duree: string;
    created_at: string;
    updated_at: string;
    client?: Client;
}

interface PaginationData {
    current_page: number;
    data: Testimonial[];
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
    testimonials: PaginationData;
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

export default function TestimonialsAdmin() {
    const { props } = usePage<PageProps>();
    const { testimonials: initialTestimonials, clients, flash, errors: serverErrors = {}, filters } = props;

    const [testimonials, setTestimonials] = useState<PaginationData>(initialTestimonials);
    const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
    const [newTestimonial, setNewTestimonial] = useState({
        client_id: "",
        rating: 5,
        text: "",
        resultats: [""],
        duree: ""
    });
    const [isAdding, setIsAdding] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    // Synchroniser les témoignages avec les props
    useEffect(() => {
        setTestimonials(initialTestimonials);
    }, [initialTestimonials]);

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

    // Ajouter un résultat
    const addResultat = () => {
        setNewTestimonial(prev => ({
            ...prev,
            resultats: [...prev.resultats, ""]
        }));
        clearError('resultats');
    };

    // Mettre à jour un résultat
    const updateResultat = (index: number, value: string) => {
        const newResultats = [...newTestimonial.resultats];
        newResultats[index] = value;
        setNewTestimonial(prev => ({
            ...prev,
            resultats: newResultats
        }));
        clearError('resultats');
        clearError(`resultats.${index}`);
    };

    // Supprimer un résultat
    const removeResultat = (index: number) => {
        if (newTestimonial.resultats.length > 1) {
            const newResultats = newTestimonial.resultats.filter((_, i) => i !== index);
            setNewTestimonial(prev => ({
                ...prev,
                resultats: newResultats
            }));
            clearError('resultats');
            clearError(`resultats.${index}`);
        }
    };

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newTestimonial.client_id) {
            newErrors.client_id = 'La sélection d\'un client est obligatoire.';
        }

        if (newTestimonial.rating < 1 || newTestimonial.rating > 5) {
            newErrors.rating = 'La note doit être entre 1 et 5.';
        }

        if (!newTestimonial.text.trim()) {
            newErrors.text = 'Le texte du témoignage est obligatoire.';
        }

        if (!newTestimonial.duree.trim()) {
            newErrors.duree = 'La durée est obligatoire.';
        }

        const filteredResultats = newTestimonial.resultats.filter(r => r.trim() !== "");
        if (filteredResultats.length === 0) {
            newErrors.resultats = 'Au moins un résultat est obligatoire.';
        }

        // Vérifier les résultats individuels
        newTestimonial.resultats.forEach((resultat, index) => {
            if (!resultat.trim() && filteredResultats.length > 0) {
                newErrors[`resultats.${index}`] = 'Ce résultat ne peut pas être vide.';
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            window.scrollTo({ top: 0, behavior: 'smooth' });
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
        router.get('/admin/testimonials', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ajouter un nouveau témoignage
    const handleAddTestimonial = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        // Filtrer les résultats vides
        const filteredResultats = newTestimonial.resultats.filter(r => r.trim() !== "");

        const formData = {
            ...newTestimonial,
            resultats: filteredResultats
        };

        router.post('/admin/testimonials', formData, {
            onSuccess: () => {
                setIsAdding(false);
                setNewTestimonial({
                    client_id: "",
                    rating: 5,
                    text: "",
                    resultats: [""],
                    duree: ""
                });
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

    // Modifier un témoignage
    const handleEditTestimonial = (testimonial: Testimonial) => {
        setEditingTestimonial(testimonial);
        // S'assurer qu'il y a au moins un résultat
        const safeResultats = testimonial.resultats.length > 0 ? [...testimonial.resultats] : [""];

        setNewTestimonial({
            client_id: testimonial.client_id.toString(),
            rating: testimonial.rating,
            text: testimonial.text,
            resultats: safeResultats,
            duree: testimonial.duree
        });
        setErrors({});
    };

    const handleSaveEdit = () => {
        if (!editingTestimonial) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        // Filtrer les résultats vides
        const filteredResultats = newTestimonial.resultats.filter(r => r.trim() !== "");

        const formData = {
            ...newTestimonial,
            resultats: filteredResultats,
            _method: 'POST'
        };

        router.post(`/admin/testimonials/${editingTestimonial.id}`, formData, {
            onSuccess: () => {
                setEditingTestimonial(null);
                setNewTestimonial({
                    client_id: "",
                    rating: 5,
                    text: "",
                    resultats: [""],
                    duree: ""
                });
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

    // Supprimer un témoignage
    const handleDeleteTestimonial = (id: number) => {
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
                router.delete(`/admin/testimonials/${id}`, {
                    preserveScroll: true,
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression du témoignage',
                            icon: 'error',
                            timer: 4000,
                        });
                    }
                });
            }
        });
    };

    // Annuler l'ajout
    const handleCancelAdd = () => {
        setIsAdding(false);
        setNewTestimonial({
            client_id: "",
            rating: 5,
            text: "",
            resultats: [""],
            duree: ""
        });
        setErrors({});
    };

    // Annuler l'édition
    const handleCancelEdit = () => {
        setEditingTestimonial(null);
        setNewTestimonial({
            client_id: "",
            rating: 5,
            text: "",
            resultats: [""],
            duree: ""
        });
        setErrors({});
    };

    // Générer les étoiles de notation
    const renderStars = (rating: number) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                size={16}
                className={i < rating ? "text-yellow-400 fill-current" : "text-gray-300"}
            />
        ));
    };

    // Tronquer le texte pour l'affichage dans le tableau
    const truncateText = (text: string, maxLength: number = 100) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Témoignages" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Témoignages
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les témoignages de vos clients
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            setIsAdding(true);
                            clearAllErrors();
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouveau Témoignage
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Formulaire d'ajout */}
                {isAdding && (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Ajouter un nouveau témoignage
                            </h3>
                            <button
                                onClick={handleCancelAdd}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Client *
                                    </label>
                                    <select
                                        value={newTestimonial.client_id}
                                        onChange={(e) => {
                                            setNewTestimonial(prev => ({ ...prev, client_id: e.target.value }));
                                            clearError('client_id');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('client_id')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                    >
                                        <option value="">Sélectionnez un client</option>
                                        {clients.map((client) => (
                                            <option key={client.id} value={client.id}>
                                                {client.nom} - {client.entreprise}
                                            </option>
                                        ))}
                                    </select>
                                    {hasError('client_id') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('client_id')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Note *
                                    </label>
                                    <div className="flex space-x-1">
                                        {[1, 2, 3, 4, 5].map((rating) => (
                                            <button
                                                key={rating}
                                                type="button"
                                                onClick={() => {
                                                    setNewTestimonial(prev => ({ ...prev, rating }));
                                                    clearError('rating');
                                                }}
                                                className="p-1 transition-transform hover:scale-110"
                                            >
                                                <Star
                                                    size={24}
                                                    className={rating <= newTestimonial.rating ? "text-yellow-400 fill-current" : "text-gray-300"}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                    <div className="text-sm text-gray-500 mt-1">
                                        {newTestimonial.rating} étoile(s) sélectionnée(s)
                                    </div>
                                    {hasError('rating') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('rating')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Texte du témoignage *
                                    </label>
                                    <textarea
                                        value={newTestimonial.text}
                                        onChange={(e) => {
                                            setNewTestimonial(prev => ({ ...prev, text: e.target.value }));
                                            clearError('text');
                                        }}
                                        rows={4}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('text')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: La sécurité de notre hôpital est cruciale. BMS a déployé une équipe exceptionnelle..."
                                    />
                                    {hasError('text') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('text')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Durée *
                                    </label>
                                    <input
                                        type="text"
                                        value={newTestimonial.duree}
                                        onChange={(e) => {
                                            setNewTestimonial(prev => ({ ...prev, duree: e.target.value }));
                                            clearError('duree');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('duree')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Client depuis 3 ans"
                                    />
                                    {hasError('duree') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('duree')}
                                        </p>
                                    )}
                                </div>

                                {/* Résultats */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Résultats mesurables *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addResultat}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('resultats') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('resultats')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newTestimonial.resultats.map((resultat, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={resultat}
                                                        onChange={(e) => updateResultat(index, e.target.value)}
                                                        placeholder="Ex: -70% incidents"
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError(`resultats.${index}`)
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                    />
                                                    {hasError(`resultats.${index}`) && (
                                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                            {getError(`resultats.${index}`)}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeResultat(index)}
                                                    disabled={newTestimonial.resultats.length <= 1}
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
                        </div>
                        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <button
                                onClick={handleAddTestimonial}
                                disabled={isSubmitting}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                            >
                                <Save size={20} />
                                {isSubmitting ? 'Ajout en cours...' : 'Ajouter le témoignage'}
                            </button>
                            <button
                                onClick={handleCancelAdd}
                                disabled={isSubmitting}
                                className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <X size={20} />
                                Annuler
                            </button>
                        </div>
                    </div>
                )}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {testimonials.from} à {testimonials.to} sur {testimonials.total} témoignage(s)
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

                {/* Tableau des témoignages */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Client
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Note
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Témoignage
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Durée
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Résultats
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
                                {testimonials.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <User className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucun témoignage trouvé</p>
                                                <p className="text-sm">Commencez par ajouter votre premier témoignage</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    testimonials.data.map((testimonial) => {
                                        const client = testimonial.client;
                                        return (
                                            <tr
                                                key={testimonial.id}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                                                            <User size={16} className="text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-gray-900 dark:text-white">
                                                                {client?.nom || 'Client inconnu'}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                {client?.entreprise || ''}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                ID: {testimonial.id}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex">
                                                            {renderStars(testimonial.rating)}
                                                        </div>
                                                        <span className="text-sm text-gray-500">
                                                            ({testimonial.rating}/5)
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="max-w-xs">
                                                        <p className="text-gray-900 dark:text-white text-sm italic leading-relaxed">
                                                            "{truncateText(testimonial.text, 120)}"
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} className="text-gray-400" />
                                                        <span className="text-gray-900 dark:text-white text-sm">
                                                            {testimonial.duree}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="max-w-xs">
                                                        {testimonial.resultats && testimonial.resultats.length > 0 ? (
                                                            <div className="space-y-1">
                                                                {testimonial.resultats.slice(0, 2).map((resultat, index) => (
                                                                    <div key={index} className="flex items-center gap-2">
                                                                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                                                                        <span className="text-xs text-gray-700 dark:text-gray-300">
                                                                            {truncateText(resultat, 50)}
                                                                        </span>
                                                                    </div>
                                                                ))}
                                                                {testimonial.resultats.length > 2 && (
                                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                        +{testimonial.resultats.length - 2} autres
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                Aucun résultat
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-gray-900 dark:text-white text-sm">
                                                        {new Date(testimonial.created_at).toLocaleDateString('fr-FR')}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleEditTestimonial(testimonial)}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                            title="Modifier"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteTestimonial(testimonial.id)}
                                                            className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                            title="Supprimer"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {testimonials.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {testimonials.current_page} sur {testimonials.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(testimonials.prev_page_url)}
                                disabled={!testimonials.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    testimonials.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {testimonials.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(testimonials.next_page_url)}
                                disabled={!testimonials.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    testimonials.next_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Formulaire d'édition modal */}
                {editingTestimonial && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Modifier le témoignage
                                    </h3>
                                    <button
                                        onClick={handleCancelEdit}
                                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Client *
                                            </label>
                                            <select
                                                value={newTestimonial.client_id}
                                                onChange={(e) => {
                                                    setNewTestimonial(prev => ({ ...prev, client_id: e.target.value }));
                                                    clearError('client_id');
                                                }}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('client_id')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            >
                                                <option value="">Sélectionnez un client</option>
                                                {clients.map((client) => (
                                                    <option key={client.id} value={client.id}>
                                                        {client.nom} - {client.entreprise}
                                                    </option>
                                                ))}
                                            </select>
                                            {hasError('client_id') && (
                                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                    {getError('client_id')}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Note *
                                            </label>
                                            <div className="flex space-x-1">
                                                {[1, 2, 3, 4, 5].map((rating) => (
                                                    <button
                                                        key={rating}
                                                        type="button"
                                                        onClick={() => {
                                                            setNewTestimonial(prev => ({ ...prev, rating }));
                                                            clearError('rating');
                                                        }}
                                                        className="p-1 transition-transform hover:scale-110"
                                                    >
                                                        <Star
                                                            size={24}
                                                            className={rating <= newTestimonial.rating ? "text-yellow-400 fill-current" : "text-gray-300"}
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                            {hasError('rating') && (
                                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                    {getError('rating')}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Texte du témoignage *
                                            </label>
                                            <textarea
                                                value={newTestimonial.text}
                                                onChange={(e) => {
                                                    setNewTestimonial(prev => ({ ...prev, text: e.target.value }));
                                                    clearError('text');
                                                }}
                                                rows={4}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('text')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            />
                                            {hasError('text') && (
                                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                    {getError('text')}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Durée *
                                            </label>
                                            <input
                                                type="text"
                                                value={newTestimonial.duree}
                                                onChange={(e) => {
                                                    setNewTestimonial(prev => ({ ...prev, duree: e.target.value }));
                                                    clearError('duree');
                                                }}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('duree')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            />
                                            {hasError('duree') && (
                                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                    {getError('duree')}
                                                </p>
                                            )}
                                        </div>

                                        {/* Résultats */}
                                        <div>
                                            <div className="flex justify-between items-center mb-4">
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Résultats mesurables *
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={addResultat}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                                >
                                                    <Plus size={16} />
                                                    Ajouter
                                                </button>
                                            </div>

                                            {hasError('resultats') && (
                                                <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                                    {getError('resultats')}
                                                </p>
                                            )}

                                            <div className="space-y-3">
                                                {newTestimonial.resultats.map((resultat, index) => (
                                                    <div key={index} className="flex gap-3 items-center">
                                                        <div className="flex-1">
                                                            <input
                                                                type="text"
                                                                value={resultat}
                                                                onChange={(e) => updateResultat(index, e.target.value)}
                                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                    hasError(`resultats.${index}`)
                                                                        ? 'border-red-500 focus:border-red-500'
                                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                                }`}
                                                            />
                                                            {hasError(`resultats.${index}`) && (
                                                                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                    {getError(`resultats.${index}`)}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeResultat(index)}
                                                            disabled={newTestimonial.resultats.length <= 1}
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
                                </div>
                                <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <button
                                        onClick={handleSaveEdit}
                                        disabled={isSubmitting}
                                        className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                    >
                                        <Save size={20} />
                                        {isSubmitting ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                                    </button>
                                    <button
                                        onClick={handleCancelEdit}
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
            </div>
        </AppLayout>
    );
}
