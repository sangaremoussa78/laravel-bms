import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Membres de la Direction',
        href: '/admin/direction/membres',
    },
];

interface Membre {
    id: number;
    nom: string;
    prenom: string;
    titre: string;
    image: string | null;
    fonctions: string[];
    competences: string[];
    email: string;
    telephone: string;
    ordre_affichage: number;
    est_actif: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: Membre[];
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
    membres: PaginationData;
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

export default function DirectionMembres() {
    const { props } = usePage<PageProps>();
    const { membres: initialMembres, flash, errors: serverErrors = {}, filters } = props;

    const [membres, setMembres] = useState<PaginationData>(initialMembres);
    const [editingMembre, setEditingMembre] = useState<Membre | null>(null);
    const [newMembre, setNewMembre] = useState({
        image: null as File | null,
        nom: "",
        prenom: "",
        titre: "",
        fonctions: [""],
        competences: [""],
        email: "",
        telephone: "",
        ordre_affichage: 0,
        est_actif: true
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Mettre à jour les membres quand les props changent
    useEffect(() => {
        setMembres(initialMembres);
    }, [initialMembres]);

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
        setNewMembre({
            image: null,
            nom: "",
            prenom: "",
            titre: "",
            fonctions: [""],
            competences: [""],
            email: "",
            telephone: "",
            ordre_affichage: 0,
            est_actif: true
        });
        setImagePreview(null);
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (membre: Membre) => {
        setEditingMembre(membre);
        setNewMembre({
            image: null,
            nom: membre.nom,
            prenom: membre.prenom,
            titre: membre.titre,
            fonctions: [...membre.fonctions],
            competences: [...membre.competences],
            email: membre.email,
            telephone: membre.telephone,
            ordre_affichage: membre.ordre_affichage,
            est_actif: membre.est_actif
        });
        setImagePreview(null);
        setIsEditingModalOpen(true);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingMembre(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Gérer la sélection d'image
    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewMembre(prev => ({ ...prev, image: file }));
            clearError('image');

            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Gérer les fonctions
    const addFonction = () => {
        setNewMembre(prev => ({
            ...prev,
            fonctions: [...prev.fonctions, ""]
        }));
        clearError('fonctions');
    };

    const removeFonction = (index: number) => {
        if (newMembre.fonctions.length > 1) {
            setNewMembre(prev => ({
                ...prev,
                fonctions: prev.fonctions.filter((_, i) => i !== index)
            }));
            clearError('fonctions');
        }
    };

    const updateFonction = (index: number, value: string) => {
        setNewMembre(prev => ({
            ...prev,
            fonctions: prev.fonctions.map((f, i) => i === index ? value : f)
        }));
        clearError('fonctions');
    };

    // Gérer les compétences
    const addCompetence = () => {
        setNewMembre(prev => ({
            ...prev,
            competences: [...prev.competences, ""]
        }));
        clearError('competences');
    };

    const removeCompetence = (index: number) => {
        if (newMembre.competences.length > 1) {
            setNewMembre(prev => ({
                ...prev,
                competences: prev.competences.filter((_, i) => i !== index)
            }));
            clearError('competences');
        }
    };

    const updateCompetence = (index: number, value: string) => {
        setNewMembre(prev => ({
            ...prev,
            competences: prev.competences.map((c, i) => i === index ? value : c)
        }));
        clearError('competences');
    };

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newMembre.nom.trim()) {
            newErrors.nom = 'Le nom est obligatoire.';
        }

        if (!newMembre.prenom.trim()) {
            newErrors.prenom = 'Le prénom est obligatoire.';
        }

        if (!newMembre.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (newMembre.fonctions.some(f => !f.trim())) {
            newErrors.fonctions = 'Toutes les fonctions doivent être renseignées.';
        }

        if (newMembre.competences.some(c => !c.trim())) {
            newErrors.competences = 'Toutes les compétences doivent être renseignées.';
        }

        if (!newMembre.email.trim()) {
            newErrors.email = 'L\'email est obligatoire.';
        } else if (!/\S+@\S+\.\S+/.test(newMembre.email)) {
            newErrors.email = 'L\'email doit être valide.';
        }

        if (!newMembre.telephone.trim()) {
            newErrors.telephone = 'Le téléphone est obligatoire.';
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
        router.get('/admin/direction/membres', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ajouter un nouveau membre
    const handleAddMembre = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = new FormData();
        if (newMembre.image) {
            formData.append('image', newMembre.image);
        }
        formData.append('nom', newMembre.nom);
        formData.append('prenom', newMembre.prenom);
        formData.append('titre', newMembre.titre);
        newMembre.fonctions.forEach((fonction, index) => {
            formData.append(`fonctions[${index}]`, fonction);
        });
        newMembre.competences.forEach((competence, index) => {
            formData.append(`competences[${index}]`, competence);
        });
        formData.append('email', newMembre.email);
        formData.append('telephone', newMembre.telephone);
        formData.append('ordre_affichage', newMembre.ordre_affichage.toString());
        formData.append('est_actif', newMembre.est_actif ? '1' : '0');

        router.post('/admin/direction/membres', formData, {
            onSuccess: () => {
                closeAddModal();
                setNewMembre({
                    image: null,
                    nom: "",
                    prenom: "",
                    titre: "",
                    fonctions: [""],
                    competences: [""],
                    email: "",
                    telephone: "",
                    ordre_affichage: 0,
                    est_actif: true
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

    // Modifier un membre
    const handleSaveEdit = () => {
        if (!editingMembre) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = new FormData();

        if (newMembre.image) {
            formData.append('image', newMembre.image);
        }

        formData.append('nom', newMembre.nom);
        formData.append('prenom', newMembre.prenom);
        formData.append('titre', newMembre.titre);
        newMembre.fonctions.forEach((fonction, index) => {
            formData.append(`fonctions[${index}]`, fonction);
        });
        newMembre.competences.forEach((competence, index) => {
            formData.append(`competences[${index}]`, competence);
        });
        formData.append('email', newMembre.email);
        formData.append('telephone', newMembre.telephone);
        formData.append('ordre_affichage', newMembre.ordre_affichage.toString());
        formData.append('est_actif', newMembre.est_actif ? '1' : '0');
        formData.append('_method', 'POST');

        router.post(`/admin/direction/membres/${editingMembre.id}`, formData, {
            onSuccess: () => {
                closeEditModal();
                setNewMembre({
                    image: null,
                    nom: "",
                    prenom: "",
                    titre: "",
                    fonctions: [""],
                    competences: [""],
                    email: "",
                    telephone: "",
                    ordre_affichage: 0,
                    est_actif: true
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

    // Supprimer un membre
    const handleDeleteMembre = (id: number) => {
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
                router.delete(`/admin/direction/membres/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    // Toggle activation
    const toggleMembreActive = (id: number) => {
        router.patch(`/admin/direction/membres/${id}/toggle-active`, {}, {
            preserveScroll: true,
        });
    };

    // Obtenir l'URL complète de l'image
    const getImageUrl = (imagePath: string) => {
        return `http://localhost:8000/${imagePath}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Membres de la Direction" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Membres de la Direction
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les membres de l'équipe de direction
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouveau Membre
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {membres.from} à {membres.to} sur {membres.total} membre(s)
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

                {/* Liste des membres */}
                <div className="grid gap-6">
                    {membres.data.map((membre) => (
                        <div
                            key={membre.id}
                            className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 ${
                                !membre.est_actif ? 'opacity-60' : 'hover:shadow-md'
                            }`}
                        >
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Photo */}
                                <div className="flex-shrink-0 w-full lg:w-64">
                                    {membre.image ? (
                                        <img
                                            src={getImageUrl(membre.image)}
                                            alt={`${membre.prenom} ${membre.nom}`}
                                            className="w-48 h-48 lg:w-64 lg:h-64 object-cover rounded-full mx-auto shadow-sm"
                                        />
                                    ) : (
                                        <div className="w-48 h-48 lg:w-64 lg:h-64 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 mx-auto">
                                            <div className="text-center">
                                                <ImageIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                                                <span className="text-gray-500 dark:text-gray-400 text-sm">Aucune photo</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Contenu */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {membre.prenom} {membre.nom}
                                            </h3>
                                            <p className="text-lg font-semibold mt-1 text-blue-600 dark:text-blue-400">
                                                {membre.titre}
                                            </p>
                                            <div className="flex flex-wrap gap-2 mt-3">
                                                {membre.fonctions.map((fonction, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-400 rounded-full text-sm font-medium border border-blue-200 dark:border-blue-800"
                                                    >
                                                        {fonction}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2 ml-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                membre.est_actif
                                                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800'
                                                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800'
                                            }`}>
                                                {membre.est_actif ? '🟢 Actif' : '🔴 Inactif'}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                Ordre: {membre.ordre_affichage}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                ID: {membre.id}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Informations de contact */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                                                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                                                <p className="text-gray-900 dark:text-white font-medium">{membre.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/>
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">Téléphone</p>
                                                <p className="text-gray-900 dark:text-white font-medium">{membre.telephone}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Compétences */}
                                    <div className="mb-6">
                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Compétences</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {membre.competences.map((competence, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm border border-gray-200 dark:border-gray-600"
                                                >
                                                    {competence}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            onClick={() => openEditModal(membre)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                        >
                                            <Edit size={16} />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={() => toggleMembreActive(membre.id)}
                                            className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm ${
                                                membre.est_actif
                                                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                                    : 'bg-green-600 hover:bg-green-700 text-white'
                                            }`}
                                        >
                                            {membre.est_actif ? 'Désactiver' : 'Activer'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteMembre(membre.id)}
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
                {membres.total > membres.per_page && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {membres.current_page} sur {membres.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(membres.prev_page_url)}
                                disabled={!membres.prev_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                <ChevronLeft size={16} />
                                Précédent
                            </button>

                            {/* Numéros de page */}
                            <div className="flex gap-1">
                                {membres.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(membres.next_page_url)}
                                disabled={!membres.next_page_url}
                                className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                            >
                                Suivant
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {membres.data.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <ImageIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun membre configuré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre premier membre de la direction pour l'afficher sur le site.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le premier membre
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
                                            Ajouter un Nouveau Membre
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouveau membre de la direction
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
                                        Photo du membre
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
                                                        className="w-48 h-48 mx-auto object-cover rounded-full"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer la photo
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
                                            Nom *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.nom}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Nom du membre"
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Prénom *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.prenom}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, prenom: e.target.value }));
                                                clearError('prenom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('prenom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Prénom du membre"
                                        />
                                        {hasError('prenom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('prenom')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.titre}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Poste occupé"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Ordre d'affichage *
                                        </label>
                                        <input
                                            type="number"
                                            value={newMembre.ordre_affichage}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, ordre_affichage: parseInt(e.target.value) || 0 }));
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
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            value={newMembre.email}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, email: e.target.value }));
                                                clearError('email');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('email')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="email@exemple.com"
                                        />
                                        {hasError('email') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('email')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.telephone}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, telephone: e.target.value }));
                                                clearError('telephone');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('telephone')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="+33 1 23 45 67 89"
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Fonctions */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fonctions *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addFonction}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('fonctions') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('fonctions')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newMembre.fonctions.map((fonction, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={fonction}
                                                        onChange={(e) => updateFonction(index, e.target.value)}
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError('fonctions')
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                        placeholder={`Fonction ${index + 1}`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFonction(index)}
                                                    disabled={newMembre.fonctions.length <= 1}
                                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                    title="Supprimer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Compétences */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Compétences *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addCompetence}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('competences') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('competences')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newMembre.competences.map((competence, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={competence}
                                                        onChange={(e) => updateCompetence(index, e.target.value)}
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError('competences')
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                        placeholder={`Compétence ${index + 1}`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeCompetence(index)}
                                                    disabled={newMembre.competences.length <= 1}
                                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                    title="Supprimer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="est_actif"
                                        checked={newMembre.est_actif}
                                        onChange={(e) => setNewMembre(prev => ({ ...prev, est_actif: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor="est_actif" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                        Membre actif
                                    </label>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddMembre}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter le membre'}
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
            {isEditingModalOpen && editingMembre && (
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
                                            Modifier le Membre
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations du membre de la direction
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
                                        Nouvelle photo (optionnel)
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
                                            id="edit-image-upload"
                                        />
                                        <label htmlFor="edit-image-upload" className="cursor-pointer">
                                            {imagePreview ? (
                                                <div className="relative">
                                                    <img
                                                        src={imagePreview}
                                                        alt="Preview"
                                                        className="w-48 h-48 mx-auto object-cover rounded-full"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer la photo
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
                                    {editingMembre.image && (
                                        <div className="mt-4">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Photo actuelle :</p>
                                            <img
                                                src={getImageUrl(editingMembre.image)}
                                                alt="Current"
                                                className="w-32 h-32 object-cover rounded-full border border-gray-200 dark:border-gray-600"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.nom}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Nom du membre"
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Prénom *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.prenom}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, prenom: e.target.value }));
                                                clearError('prenom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('prenom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Prénom du membre"
                                        />
                                        {hasError('prenom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('prenom')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Titre *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.titre}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, titre: e.target.value }));
                                                clearError('titre');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('titre')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Poste occupé"
                                        />
                                        {hasError('titre') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('titre')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Ordre d'affichage *
                                        </label>
                                        <input
                                            type="number"
                                            value={newMembre.ordre_affichage}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, ordre_affichage: parseInt(e.target.value) || 0 }));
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
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            value={newMembre.email}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, email: e.target.value }));
                                                clearError('email');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('email')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="email@exemple.com"
                                        />
                                        {hasError('email') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('email')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.telephone}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, telephone: e.target.value }));
                                                clearError('telephone');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('telephone')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="+33 1 23 45 67 89"
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Fonctions */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fonctions *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addFonction}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('fonctions') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('fonctions')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newMembre.fonctions.map((fonction, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={fonction}
                                                        onChange={(e) => updateFonction(index, e.target.value)}
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError('fonctions')
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                        placeholder={`Fonction ${index + 1}`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFonction(index)}
                                                    disabled={newMembre.fonctions.length <= 1}
                                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                    title="Supprimer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Compétences */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Compétences *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addCompetence}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('competences') && (
                                        <p className="mb-3 text-sm text-red-600 dark:text-red-400">
                                            {getError('competences')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newMembre.competences.map((competence, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={competence}
                                                        onChange={(e) => updateCompetence(index, e.target.value)}
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError('competences')
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                        placeholder={`Compétence ${index + 1}`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeCompetence(index)}
                                                    disabled={newMembre.competences.length <= 1}
                                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                    title="Supprimer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="edit_est_actif"
                                        checked={newMembre.est_actif}
                                        onChange={(e) => setNewMembre(prev => ({ ...prev, est_actif: e.target.checked }))}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor="edit_est_actif" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                        Membre actif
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
                                    {isSubmitting ? 'Mise à jour...' : 'Mettre à jour le membre'}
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
