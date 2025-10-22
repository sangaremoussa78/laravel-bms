import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, Image as ImageIcon, ChevronLeft, ChevronRight, Mail, Phone, MapPin, Clock, User } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Membres du Secrétariat',
        href: '/admin/secretariat/membres',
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
    couleur_gradient: string;
    couleur_badge: string;
    horaires: string;
    localisation: string;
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

// Options de couleurs prédéfinies
const GRADIENT_OPTIONS = [
    { value: "from-blue-600 to-purple-600", label: "Bleu → Violet", preview: "bg-gradient-to-r from-blue-600 to-purple-600" },
    { value: "from-green-600 to-blue-600", label: "Vert → Bleu", preview: "bg-gradient-to-r from-green-600 to-blue-600" },
    { value: "from-pink-600 to-purple-600", label: "Rose → Violet", preview: "bg-gradient-to-r from-pink-600 to-purple-600" },
    { value: "from-orange-600 to-red-600", label: "Orange → Rouge", preview: "bg-gradient-to-r from-orange-600 to-red-600" },
    { value: "from-teal-600 to-cyan-600", label: "Teal → Cyan", preview: "bg-gradient-to-r from-teal-600 to-cyan-600" },
];

const BADGE_COLOR_OPTIONS = [
    { value: "bg-blue-100 text-blue-800", label: "Bleu clair", preview: "bg-blue-100 text-blue-800" },
    { value: "bg-green-100 text-green-800", label: "Vert clair", preview: "bg-green-100 text-green-800" },
    { value: "bg-pink-100 text-pink-800", label: "Rose clair", preview: "bg-pink-100 text-pink-800" },
    { value: "bg-orange-100 text-orange-800", label: "Orange clair", preview: "bg-orange-100 text-orange-800" },
    { value: "bg-teal-100 text-teal-800", label: "Teal clair", preview: "bg-teal-100 text-teal-800" },
];

export default function SecretariatMembresAdmin() {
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
        couleur_gradient: "from-blue-600 to-purple-600",
        couleur_badge: "bg-blue-100 text-blue-800",
        horaires: "",
        localisation: "",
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

    // Synchroniser les membres avec les props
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

    // Gérer les fonctions
    const addFonction = () => {
        setNewMembre(prev => ({
            ...prev,
            fonctions: [...prev.fonctions, ""]
        }));
    };

    const removeFonction = (index: number) => {
        if (newMembre.fonctions.length > 1) {
            setNewMembre(prev => ({
                ...prev,
                fonctions: prev.fonctions.filter((_, i) => i !== index)
            }));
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
    };

    const removeCompetence = (index: number) => {
        if (newMembre.competences.length > 1) {
            setNewMembre(prev => ({
                ...prev,
                competences: prev.competences.filter((_, i) => i !== index)
            }));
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

        if (!newMembre.couleur_gradient.trim()) {
            newErrors.couleur_gradient = 'La couleur de gradient est obligatoire.';
        }

        if (!newMembre.couleur_badge.trim()) {
            newErrors.couleur_badge = 'La couleur de badge est obligatoire.';
        }

        if (!newMembre.horaires.trim()) {
            newErrors.horaires = 'Les horaires sont obligatoires.';
        }

        if (!newMembre.localisation.trim()) {
            newErrors.localisation = 'La localisation est obligatoire.';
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
        setNewMembre({
            image: null,
            nom: "",
            prenom: "",
            titre: "",
            fonctions: [""],
            competences: [""],
            email: "",
            telephone: "",
            couleur_gradient: "from-blue-600 to-purple-600",
            couleur_badge: "bg-blue-100 text-blue-800",
            horaires: "",
            localisation: "",
            ordre_affichage: 0,
            est_actif: true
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
            couleur_gradient: membre.couleur_gradient,
            couleur_badge: membre.couleur_badge,
            horaires: membre.horaires,
            localisation: membre.localisation,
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
        setImagePreview(null);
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
        router.get('/admin/secretariat/membres', { perPage: newPerPage }, {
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
        formData.append('couleur_gradient', newMembre.couleur_gradient);
        formData.append('couleur_badge', newMembre.couleur_badge);
        formData.append('horaires', newMembre.horaires);
        formData.append('localisation', newMembre.localisation);
        formData.append('ordre_affichage', newMembre.ordre_affichage.toString());
        formData.append('est_actif', newMembre.est_actif ? '1' : '0');

        router.post('/admin/secretariat/membres', formData, {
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
        formData.append('couleur_gradient', newMembre.couleur_gradient);
        formData.append('couleur_badge', newMembre.couleur_badge);
        formData.append('horaires', newMembre.horaires);
        formData.append('localisation', newMembre.localisation);
        formData.append('ordre_affichage', newMembre.ordre_affichage.toString());
        formData.append('est_actif', newMembre.est_actif ? '1' : '0');
        formData.append('_method', 'PUT');

        router.post(`/admin/secretariat/membres/${editingMembre.id}`, formData, {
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
                router.delete(`/admin/secretariat/membres/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    // Toggle activation
    const toggleMembreActive = (id: number) => {
        router.patch(`/admin/secretariat/membres/${id}/toggle-active`, {}, {
            preserveScroll: true,
        });
    };

    // Obtenir l'URL complète de l'image
    const getImageUrl = (imagePath: string) => {
        return `http://localhost:8000/${imagePath}`;
    };

    // Tronquer le texte pour l'affichage dans le tableau
    const truncateText = (text: string, maxLength: number = 50) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Membres du Secrétariat" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Membres du Secrétariat
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les membres de l'équipe administrative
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

                {/* Tableau des membres */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Membre
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Poste & Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Fonctions
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Compétences
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Localisation & Horaires
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                                {membres.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <User className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucun membre trouvé</p>
                                                <p className="text-sm">Commencez par ajouter votre premier membre</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    membres.data.map((membre) => (
                                        <tr
                                            key={membre.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    {membre.image ? (
                                                        <img
                                                            src={getImageUrl(membre.image)}
                                                            alt={`${membre.prenom} ${membre.nom}`}
                                                            className="w-12 h-12 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center border-2 border-gray-200 dark:border-gray-600">
                                                            <User size={20} className="text-gray-400" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="font-medium text-gray-900 dark:text-white">
                                                            {membre.prenom} {membre.nom}
                                                        </div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            ID: {membre.id} | Ordre: {membre.ordre_affichage}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className={`font-semibold bg-gradient-to-r ${membre.couleur_gradient} bg-clip-text text-transparent text-sm`}>
                                                        {membre.titre}
                                                    </div>
                                                    <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                                        <Mail size={12} />
                                                        {truncateText(membre.email, 25)}
                                                    </div>
                                                    <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                                        <Phone size={12} />
                                                        {membre.telephone}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="max-w-xs">
                                                    {membre.fonctions.slice(0, 2).map((fonction, index) => (
                                                        <span
                                                            key={index}
                                                            className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${membre.couleur_badge} border mb-1 mr-1`}
                                                        >
                                                            {truncateText(fonction, 20)}
                                                        </span>
                                                    ))}
                                                    {membre.fonctions.length > 2 && (
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            +{membre.fonctions.length - 2} autres
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="max-w-xs">
                                                    {membre.competences.slice(0, 2).map((competence, index) => (
                                                        <span
                                                            key={index}
                                                            className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs border border-gray-200 dark:border-gray-600 mb-1 mr-1"
                                                        >
                                                            {truncateText(competence, 20)}
                                                        </span>
                                                    ))}
                                                    {membre.competences.length > 2 && (
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            +{membre.competences.length - 2} autres
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                                        <MapPin size={12} />
                                                        {truncateText(membre.localisation, 25)}
                                                    </div>
                                                    <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                                        <Clock size={12} />
                                                        {truncateText(membre.horaires, 25)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    membre.est_actif
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                                }`}>
                                                    {membre.est_actif ? 'Actif' : 'Inactif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(membre)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Modifier"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => toggleMembreActive(membre.id)}
                                                        className={`p-2 rounded-lg transition-colors duration-200 ${
                                                            membre.est_actif
                                                                ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                                                : 'bg-green-600 hover:bg-green-700 text-white'
                                                        }`}
                                                        title={membre.est_actif ? 'Désactiver' : 'Activer'}
                                                    >
                                                        {membre.est_actif ? '🔴' : '🟢'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteMembre(membre.id)}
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
                {membres.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {membres.current_page} sur {membres.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(membres.prev_page_url)}
                                disabled={!membres.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    membres.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {membres.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(membres.next_page_url)}
                                disabled={!membres.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    membres.next_page_url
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
                                            Ajouter un Nouveau Membre
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouveau membre du secrétariat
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

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de gradient *
                                        </label>
                                        <select
                                            value={newMembre.couleur_gradient}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, couleur_gradient: e.target.value }));
                                                clearError('couleur_gradient');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('couleur_gradient')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {GRADIENT_OPTIONS.map(option => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="mt-2 flex gap-2">
                                            {GRADIENT_OPTIONS.map((option) => (
                                                <div
                                                    key={option.value}
                                                    className={`w-6 h-6 rounded cursor-pointer border-2 ${
                                                        newMembre.couleur_gradient === option.value
                                                        ? 'border-blue-500'
                                                        : 'border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        setNewMembre(prev => ({ ...prev, couleur_gradient: option.value }));
                                                        clearError('couleur_gradient');
                                                    }}
                                                >
                                                    <div className={`w-full h-full rounded ${option.preview}`}></div>
                                                </div>
                                            ))}
                                        </div>
                                        {hasError('couleur_gradient') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('couleur_gradient')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de badge *
                                        </label>
                                        <select
                                            value={newMembre.couleur_badge}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, couleur_badge: e.target.value }));
                                                clearError('couleur_badge');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('couleur_badge')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {BADGE_COLOR_OPTIONS.map(option => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="mt-2 flex gap-2">
                                            {BADGE_COLOR_OPTIONS.map((option) => (
                                                <div
                                                    key={option.value}
                                                    className={`w-6 h-6 rounded cursor-pointer border-2 flex items-center justify-center text-xs ${
                                                        newMembre.couleur_badge === option.value
                                                        ? 'border-blue-500'
                                                        : 'border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        setNewMembre(prev => ({ ...prev, couleur_badge: option.value }));
                                                        clearError('couleur_badge');
                                                    }}
                                                >
                                                    <div className={`w-full h-full rounded flex items-center justify-center ${option.preview}`}>
                                                        Aa
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {hasError('couleur_badge') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('couleur_badge')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Horaires *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.horaires}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, horaires: e.target.value }));
                                                clearError('horaires');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('horaires')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Lun-Ven: 9h-17h"
                                        />
                                        {hasError('horaires') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('horaires')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Localisation *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.localisation}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, localisation: e.target.value }));
                                                clearError('localisation');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('localisation')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Bureau 204, Bâtiment A"
                                        />
                                        {hasError('localisation') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('localisation')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Fonctions */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fonctions *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addFonction}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            + Ajouter une fonction
                                        </button>
                                    </div>
                                    {newMembre.fonctions.map((fonction, index) => (
                                        <div key={index} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                value={fonction}
                                                onChange={(e) => updateFonction(index, e.target.value)}
                                                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('fonctions')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                                placeholder={`Fonction ${index + 1}`}
                                            />
                                            {newMembre.fonctions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeFonction(index)}
                                                    className="px-3 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {hasError('fonctions') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('fonctions')}
                                        </p>
                                    )}
                                </div>

                                {/* Compétences */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Compétences *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addCompetence}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            + Ajouter une compétence
                                        </button>
                                    </div>
                                    {newMembre.competences.map((competence, index) => (
                                        <div key={index} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                value={competence}
                                                onChange={(e) => updateCompetence(index, e.target.value)}
                                                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('competences')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                                placeholder={`Compétence ${index + 1}`}
                                            />
                                            {newMembre.competences.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeCompetence(index)}
                                                    className="px-3 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {hasError('competences') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('competences')}
                                        </p>
                                    )}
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
                                            Modifiez les informations du membre existant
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
                                    <div className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors duration-300 cursor-pointer ${
                                        hasError('image')
                                            ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-gray-50 dark:bg-gray-700'
                                    }`}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageSelect}
                                            className="hidden"
                                            id={`edit-image-${editingMembre.id}`}
                                        />
                                        <label htmlFor={`edit-image-${editingMembre.id}`} className="cursor-pointer">
                                            {imagePreview ? (
                                                <div className="relative">
                                                    <img
                                                        src={imagePreview}
                                                        alt="Preview"
                                                        className="w-32 h-32 mx-auto object-cover rounded-full"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-4">
                                                    <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" />
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        Cliquer pour changer la photo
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
                                        <div className="mt-3">
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Photo actuelle :</p>
                                            <img
                                                src={getImageUrl(editingMembre.image)}
                                                alt="Current"
                                                className="w-32 h-32 object-cover rounded-full border border-gray-200 dark:border-gray-600"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de gradient *
                                        </label>
                                        <select
                                            value={newMembre.couleur_gradient}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, couleur_gradient: e.target.value }));
                                                clearError('couleur_gradient');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('couleur_gradient')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {GRADIENT_OPTIONS.map(option => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="mt-2 flex gap-2">
                                            {GRADIENT_OPTIONS.map((option) => (
                                                <div
                                                    key={option.value}
                                                    className={`w-6 h-6 rounded cursor-pointer border-2 ${
                                                        newMembre.couleur_gradient === option.value
                                                        ? 'border-blue-500'
                                                        : 'border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        setNewMembre(prev => ({ ...prev, couleur_gradient: option.value }));
                                                        clearError('couleur_gradient');
                                                    }}
                                                >
                                                    <div className={`w-full h-full rounded ${option.preview}`}></div>
                                                </div>
                                            ))}
                                        </div>
                                        {hasError('couleur_gradient') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('couleur_gradient')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Couleur de badge *
                                        </label>
                                        <select
                                            value={newMembre.couleur_badge}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, couleur_badge: e.target.value }));
                                                clearError('couleur_badge');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('couleur_badge')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        >
                                            {BADGE_COLOR_OPTIONS.map(option => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="mt-2 flex gap-2">
                                            {BADGE_COLOR_OPTIONS.map((option) => (
                                                <div
                                                    key={option.value}
                                                    className={`w-6 h-6 rounded cursor-pointer border-2 flex items-center justify-center text-xs ${
                                                        newMembre.couleur_badge === option.value
                                                        ? 'border-blue-500'
                                                        : 'border-gray-300'
                                                    }`}
                                                    onClick={() => {
                                                        setNewMembre(prev => ({ ...prev, couleur_badge: option.value }));
                                                        clearError('couleur_badge');
                                                    }}
                                                >
                                                    <div className={`w-full h-full rounded flex items-center justify-center ${option.preview}`}>
                                                        Aa
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {hasError('couleur_badge') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('couleur_badge')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Horaires *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.horaires}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, horaires: e.target.value }));
                                                clearError('horaires');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('horaires')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('horaires') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('horaires')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Localisation *
                                        </label>
                                        <input
                                            type="text"
                                            value={newMembre.localisation}
                                            onChange={(e) => {
                                                setNewMembre(prev => ({ ...prev, localisation: e.target.value }));
                                                clearError('localisation');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('localisation')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('localisation') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('localisation')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Fonctions en édition */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fonctions *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addFonction}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            + Ajouter une fonction
                                        </button>
                                    </div>
                                    {newMembre.fonctions.map((fonction, index) => (
                                        <div key={index} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                value={fonction}
                                                onChange={(e) => updateFonction(index, e.target.value)}
                                                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('fonctions')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            />
                                            {newMembre.fonctions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeFonction(index)}
                                                    className="px-3 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {hasError('fonctions') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('fonctions')}
                                        </p>
                                    )}
                                </div>

                                {/* Compétences en édition */}
                                <div>
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Compétences *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addCompetence}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                        >
                                            + Ajouter une compétence
                                        </button>
                                    </div>
                                    {newMembre.competences.map((competence, index) => (
                                        <div key={index} className="flex gap-2 mb-2">
                                            <input
                                                type="text"
                                                value={competence}
                                                onChange={(e) => updateCompetence(index, e.target.value)}
                                                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                    hasError('competences')
                                                        ? 'border-red-500 focus:border-red-500'
                                                        : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                }`}
                                            />
                                            {newMembre.competences.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeCompetence(index)}
                                                    className="px-3 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {hasError('competences') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('competences')}
                                        </p>
                                    )}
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
