import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, User, Calendar, Phone, Briefcase, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Agents',
        href: '/admin/agents',
    },
];

interface Agent {
    id: number;
    image: string;
    nom_complet: string;
    specialite: string;
    telephone: string;
    nbr_annee: number;
    competences: string[] | string;
    salaire: number;
    debut: string;
    fin: string | null;
    created_at: string;
    updated_at: string;
    chef?: {
        id: number;
        nom_complet: string;
    };
}

interface PaginationData {
    current_page: number;
    data: Agent[];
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
    agents: PaginationData;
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

export default function Agents() {
    const { props } = usePage<PageProps>();
    const { agents: initialAgents, flash, errors: serverErrors = {}, filters } = props;

    const [agents, setAgents] = useState<PaginationData>(initialAgents);
    const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
    const [newAgent, setNewAgent] = useState({
        image: null as File | null,
        nom_complet: "",
        specialite: "",
        telephone: "",
        nbr_annee: 0,
        competences: [""],
        salaire: 0,
        debut: "",
        fin: ""
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Mettre à jour les agents quand les props changent
    useEffect(() => {
        setAgents(initialAgents);
    }, [initialAgents]);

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

    // Fonction pour parser les compétences
    const parseCompetences = (competences: string[] | string): string[] => {
        if (Array.isArray(competences)) {
            return competences;
        }
        if (typeof competences === 'string') {
            try {
                const parsed = JSON.parse(competences);
                return Array.isArray(parsed) ? parsed : [];
            } catch (error) {
                console.error('Erreur parsing JSON:', error);
                return [];
            }
        }
        return [];
    };

    // Ouvrir le modal d'ajout
    const openAddModal = () => {
        setIsAddingModalOpen(true);
        clearAllErrors();
        setNewAgent({
            image: null,
            nom_complet: "",
            specialite: "",
            telephone: "",
            nbr_annee: 0,
            competences: [""],
            salaire: 0,
            debut: "",
            fin: ""
        });
        setImagePreview(null);
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (agent: Agent) => {
        setEditingAgent(agent);
        const competences = parseCompetences(agent.competences);
        const safeCompetences = competences.length > 0 ? [...competences] : [""];

        setNewAgent({
            image: null,
            nom_complet: agent.nom_complet,
            specialite: agent.specialite,
            telephone: agent.telephone,
            nbr_annee: agent.nbr_annee,
            competences: safeCompetences,
            salaire: agent.salaire,
            debut: agent.debut.split('T')[0],
            fin: agent.fin ? agent.fin.split('T')[0] : ""
        });
        setImagePreview(null);
        setIsEditingModalOpen(true);
        setErrors({});
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingAgent(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Gérer la sélection d'image
    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewAgent(prev => ({ ...prev, image: file }));
            clearError('image');

            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Ajouter une compétence
    const addCompetence = () => {
        setNewAgent(prev => ({
            ...prev,
            competences: [...prev.competences, ""]
        }));
        clearError('competences');
    };

    // Mettre à jour une compétence
    const updateCompetence = (index: number, value: string) => {
        const newCompetences = [...newAgent.competences];
        newCompetences[index] = value;
        setNewAgent(prev => ({
            ...prev,
            competences: newCompetences
        }));
        clearError('competences');
        clearError(`competences.${index}`);
    };

    // Supprimer une compétence
    const removeCompetence = (index: number) => {
        if (newAgent.competences.length > 1) {
            const newCompetences = newAgent.competences.filter((_, i) => i !== index);
            setNewAgent(prev => ({
                ...prev,
                competences: newCompetences
            }));
            clearError('competences');
            clearError(`competences.${index}`);
        }
    };

    // Validation côté client
    const validateForm = (isEdit: boolean = false): boolean => {
        const newErrors: Record<string, string> = {};

        if (!isEdit && !newAgent.image) {
            newErrors.image = 'La photo de l\'agent est obligatoire.';
        }

        if (!newAgent.nom_complet.trim()) {
            newErrors.nom_complet = 'Le nom complet est obligatoire.';
        }

        if (!newAgent.specialite.trim()) {
            newErrors.specialite = 'La spécialité est obligatoire.';
        }

        if (!newAgent.telephone.trim()) {
            newErrors.telephone = 'Le téléphone est obligatoire.';
        }

        if (newAgent.nbr_annee < 0) {
            newErrors.nbr_annee = 'Le nombre d\'années ne peut pas être négatif.';
        }

        if (newAgent.salaire < 0) {
            newErrors.salaire = 'Le salaire ne peut pas être négatif.';
        }

        if (!newAgent.debut) {
            newErrors.debut = 'La date de début est obligatoire.';
        }

        if (newAgent.fin && new Date(newAgent.fin) <= new Date(newAgent.debut)) {
            newErrors.fin = 'La date de fin doit être après la date de début.';
        }

        const filteredCompetences = newAgent.competences.filter(c => c.trim() !== "");
        if (filteredCompetences.length === 0) {
            newErrors.competences = 'Au moins une compétence est obligatoire.';
        }

        // Vérifier les compétences individuelles
        newAgent.competences.forEach((competence, index) => {
            if (!competence.trim() && filteredCompetences.length > 0) {
                newErrors[`competences.${index}`] = 'Cette compétence ne peut pas être vide.';
            }
        });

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
        router.get('/admin/agents', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ajouter un nouvel agent
    const handleAddAgent = () => {
        if (!validateForm(false)) return;

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('image', newAgent.image!);
        formData.append('nom_complet', newAgent.nom_complet);
        formData.append('specialite', newAgent.specialite);
        formData.append('telephone', newAgent.telephone);
        formData.append('nbr_annee', newAgent.nbr_annee.toString());
        formData.append('salaire', newAgent.salaire.toString());
        formData.append('debut', newAgent.debut);

        if (newAgent.fin) {
            formData.append('fin', newAgent.fin);
        }

        // Ajouter les compétences
        const filteredCompetences = newAgent.competences.filter(c => c.trim() !== "");
        filteredCompetences.forEach((competence, index) => {
            formData.append(`competences[${index}]`, competence);
        });

        router.post('/admin/agents', formData, {
            onSuccess: () => {
                closeAddModal();
                setNewAgent({
                    image: null,
                    nom_complet: "",
                    specialite: "",
                    telephone: "",
                    nbr_annee: 0,
                    competences: [""],
                    salaire: 0,
                    debut: "",
                    fin: ""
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

    // Modifier un agent
    const handleSaveEdit = () => {
        if (!editingAgent) return;

        if (!validateForm(true)) return;

        setIsSubmitting(true);

        const formData = new FormData();

        // Si une nouvelle image a été sélectionnée, l'ajouter
        if (newAgent.image) {
            formData.append('image', newAgent.image);
        }

        formData.append('nom_complet', newAgent.nom_complet);
        formData.append('specialite', newAgent.specialite);
        formData.append('telephone', newAgent.telephone);
        formData.append('nbr_annee', newAgent.nbr_annee.toString());
        formData.append('salaire', newAgent.salaire.toString());
        formData.append('debut', newAgent.debut);

        if (newAgent.fin) {
            formData.append('fin', newAgent.fin);
        }

        // Ajouter les compétences
        const filteredCompetences = newAgent.competences.filter(c => c.trim() !== "");
        filteredCompetences.forEach((competence, index) => {
            formData.append(`competences[${index}]`, competence);
        });

        formData.append('_method', 'POST');

        router.post(`/admin/agents/${editingAgent.id}`, formData, {
            onSuccess: () => {
                closeEditModal();
                setNewAgent({
                    image: null,
                    nom_complet: "",
                    specialite: "",
                    telephone: "",
                    nbr_annee: 0,
                    competences: [""],
                    salaire: 0,
                    debut: "",
                    fin: ""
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

    // Supprimer un agent
    const handleDeleteAgent = (id: number) => {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Cette action est irréversible! L'agent sera définitivement supprimé.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/agents/${id}`, {
                    preserveScroll: true,
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression de l\'agent',
                            icon: 'error',
                            timer: 4000,
                        });
                    }
                });
            }
        });
    };

    // Obtenir l'URL complète de l'image
    const getImageUrl = (imagePath: string) => {
        return `/${imagePath}`;
    };

    // Vérifier si l'agent est actif
    const isAgentActive = (agent: Agent) => {
        if (!agent.fin) return true;
        const finDate = new Date(agent.fin);
        return finDate > new Date();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Agents" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Agents
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les agents de votre entreprise
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvel Agent
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Statistiques et pagination */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Affichage de {agents.from} à {agents.to} sur {agents.total} agent(s)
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

                {/* Tableau des agents */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Agent
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Spécialité
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Expérience
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Salaire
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
                                {agents.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <User className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucun agent trouvé</p>
                                                <p className="text-sm">Commencez par ajouter votre premier agent</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    agents.data.map((agent) => (
                                        <tr
                                            key={agent.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative">
                                                        <img
                                                            src={getImageUrl(agent.image)}
                                                            alt={agent.nom_complet}
                                                            className="w-10 h-10 rounded-full object-cover"
                                                        />
                                                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${
                                                            isAgentActive(agent)
                                                                ? 'bg-green-500'
                                                                : 'bg-red-500'
                                                        }`} />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900 dark:text-white">
                                                            {agent.nom_complet}
                                                        </div>
                                                        {agent.chef && (
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                Chef: {agent.chef.nom_complet}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Briefcase className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white">
                                                        {agent.specialite}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Phone className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-900 dark:text-white">
                                                        {agent.telephone}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-gray-900 dark:text-white">
                                                    {agent.nbr_annee} an{agent.nbr_annee > 1 ? 's' : ''}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-gray-900 dark:text-white font-medium">
                                                    {agent.salaire.toLocaleString('fr-FR')} FCFA
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    isAgentActive(agent)
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                                }`}>
                                                    {isAgentActive(agent) ? 'Actif' : 'Inactif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(agent)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                        title="Modifier"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAgent(agent.id)}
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
                {agents.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {agents.current_page} sur {agents.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(agents.prev_page_url)}
                                disabled={!agents.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    agents.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {agents.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(agents.next_page_url)}
                                disabled={!agents.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    agents.next_page_url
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
                                            Ajouter un Nouvel Agent
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouvel agent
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
                                        Photo de l'agent *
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
                                                        className="w-32 h-32 mx-auto object-cover rounded-full"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-8">
                                                    <User className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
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
                                            Nom complet *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAgent.nom_complet}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, nom_complet: e.target.value }));
                                                clearError('nom_complet');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom_complet')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Nom complet de l'agent"
                                        />
                                        {hasError('nom_complet') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom_complet')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Spécialité *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAgent.specialite}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, specialite: e.target.value }));
                                                clearError('specialite');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('specialite')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Spécialité de l'agent"
                                        />
                                        {hasError('specialite') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('specialite')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAgent.telephone}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, telephone: e.target.value }));
                                                clearError('telephone');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('telephone')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Numéro de téléphone"
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Années d'expérience *
                                        </label>
                                        <input
                                            type="number"
                                            value={newAgent.nbr_annee}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, nbr_annee: parseInt(e.target.value) || 0 }));
                                                clearError('nbr_annee');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nbr_annee')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="0"
                                            min="0"
                                        />
                                        {hasError('nbr_annee') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nbr_annee')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Salaire (FCFA) *
                                        </label>
                                        <input
                                            type="number"
                                            value={newAgent.salaire}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, salaire: parseFloat(e.target.value) || 0 }));
                                                clearError('salaire');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('salaire')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                        />
                                        {hasError('salaire') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('salaire')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de début *
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgent.debut}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, debut: e.target.value }));
                                                clearError('debut');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('debut')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('debut') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('debut')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de fin
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgent.fin}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, fin: e.target.value }));
                                                clearError('fin');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('fin')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('fin') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('fin')}
                                            </p>
                                        )}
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
                                        {newAgent.competences.map((competence, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={competence}
                                                        onChange={(e) => updateCompetence(index, e.target.value)}
                                                        placeholder="Ex: Surveillance, Gestion d'équipe..."
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError(`competences.${index}`)
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeCompetence(index)}
                                                    disabled={newAgent.competences.length <= 1}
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
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddAgent}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter l\'agent'}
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
            {isEditingModalOpen && editingAgent && (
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
                                            Modifier l'Agent
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations de l'agent existant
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
                                        Photo de l'agent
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
                                            {imagePreview || editingAgent.image ? (
                                                <div className="relative">
                                                    <img
                                                        src={imagePreview || getImageUrl(editingAgent.image)}
                                                        alt="Preview"
                                                        className="w-32 h-32 mx-auto object-cover rounded-full"
                                                    />
                                                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                        Changer
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center py-8">
                                                    <User className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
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
                                            Nom complet *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAgent.nom_complet}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, nom_complet: e.target.value }));
                                                clearError('nom_complet');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom_complet')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Nom complet de l'agent"
                                        />
                                        {hasError('nom_complet') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom_complet')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Spécialité *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAgent.specialite}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, specialite: e.target.value }));
                                                clearError('specialite');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('specialite')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Spécialité de l'agent"
                                        />
                                        {hasError('specialite') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('specialite')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={newAgent.telephone}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, telephone: e.target.value }));
                                                clearError('telephone');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('telephone')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Numéro de téléphone"
                                        />
                                        {hasError('telephone') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('telephone')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Années d'expérience *
                                        </label>
                                        <input
                                            type="number"
                                            value={newAgent.nbr_annee}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, nbr_annee: parseInt(e.target.value) || 0 }));
                                                clearError('nbr_annee');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nbr_annee')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="0"
                                            min="0"
                                        />
                                        {hasError('nbr_annee') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nbr_annee')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Salaire (FCFA) *
                                        </label>
                                        <input
                                            type="number"
                                            value={newAgent.salaire}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, salaire: parseFloat(e.target.value) || 0 }));
                                                clearError('salaire');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('salaire')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                        />
                                        {hasError('salaire') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('salaire')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de début *
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgent.debut}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, debut: e.target.value }));
                                                clearError('debut');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('debut')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('debut') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('debut')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Date de fin
                                        </label>
                                        <input
                                            type="date"
                                            value={newAgent.fin}
                                            onChange={(e) => {
                                                setNewAgent(prev => ({ ...prev, fin: e.target.value }));
                                                clearError('fin');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('fin')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('fin') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('fin')}
                                            </p>
                                        )}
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
                                        {newAgent.competences.map((competence, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={competence}
                                                        onChange={(e) => updateCompetence(index, e.target.value)}
                                                        placeholder="Ex: Surveillance, Gestion d'équipe..."
                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                            hasError(`competences.${index}`)
                                                                ? 'border-red-500 focus:border-red-500'
                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                        }`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeCompetence(index)}
                                                    disabled={newAgent.competences.length <= 1}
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
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleSaveEdit}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Mise à jour...' : 'Mettre à jour l\'agent'}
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
