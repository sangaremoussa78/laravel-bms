import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit, Save, X, ListChecks, Check, X as XIcon } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Plans Tarifaires',
        href: '/admin/pricing-plans',
    },
];

interface PlanFeature {
    id?: number;
    text: string;
    included: boolean;
    order?: number;
}

interface PricingPlan {
    id: number;
    nom: string;
    prix: string;
    periode: string;
    description: string;
    color_gradient: string;
    savings: string | null;
    features: PlanFeature[];
    created_at: string;
    updated_at: string;
}

interface PageProps {
    pricingPlans: PricingPlan[];
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

// Options de couleurs prédéfinies
const COLOR_OPTIONS = [
    { value: 'from-blue-500 to-cyan-500', label: 'Bleu vers Cyan', preview: 'bg-gradient-to-r from-blue-500 to-cyan-500' },
    { value: 'from-purple-500 to-pink-500', label: 'Violet vers Rose', preview: 'bg-gradient-to-r from-purple-500 to-pink-500' },
    { value: 'from-green-500 to-emerald-500', label: 'Vert vers Émeraude', preview: 'bg-gradient-to-r from-green-500 to-emerald-500' },
    { value: 'from-orange-500 to-red-500', label: 'Orange vers Rouge', preview: 'bg-gradient-to-r from-orange-500 to-red-500' },
    { value: 'from-indigo-500 to-purple-500', label: 'Indigo vers Violet', preview: 'bg-gradient-to-r from-indigo-500 to-purple-500' },
    { value: 'from-teal-500 to-blue-500', label: 'Sarcelle vers Bleu', preview: 'bg-gradient-to-r from-teal-500 to-blue-500' },
];

export default function PricingPlans() {
    const { props } = usePage<PageProps>();
    const { pricingPlans: initialPlans, flash, errors: serverErrors = {} } = props;

    const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(initialPlans);
    const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
    const [newPlan, setNewPlan] = useState({
        nom: "",
        prix: "",
        periode: "par mois",
        description: "",
        color_gradient: "from-blue-500 to-cyan-500",
        savings: "",
        features: [{ text: "", included: true }] as PlanFeature[]
    });
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);
    const [isEditingModalOpen, setIsEditingModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const addModalRef = useRef<HTMLDivElement>(null);
    const editModalRef = useRef<HTMLDivElement>(null);

    // Trouver l'option de couleur sélectionnée pour l'aperçu
    const selectedColorOption = COLOR_OPTIONS.find(option => option.value === newPlan.color_gradient);

    // Mettre à jour l'état local quand les props changent
    useEffect(() => {
        setPricingPlans(initialPlans);
    }, [initialPlans]);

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

    // Recharger les données depuis le serveur
    const reloadData = () => {
        router.reload({ only: ['pricingPlans'] });
    };

    // Gestion des fonctionnalités
    const addFeature = () => {
        setNewPlan(prev => ({
            ...prev,
            features: [...prev.features, { text: "", included: true }]
        }));
    };

    const updateFeature = (index: number, field: keyof PlanFeature, value: string | boolean) => {
        setNewPlan(prev => ({
            ...prev,
            features: prev.features.map((feature, i) =>
                i === index ? { ...feature, [field]: value } : feature
            )
        }));
    };

    const removeFeature = (index: number) => {
        if (newPlan.features.length > 1) {
            setNewPlan(prev => ({
                ...prev,
                features: prev.features.filter((_, i) => i !== index)
            }));
        }
    };

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newPlan.nom.trim()) {
            newErrors.nom = 'Le nom du plan est obligatoire.';
        }

        if (!newPlan.prix.trim()) {
            newErrors.prix = 'Le prix est obligatoire.';
        }

        if (!newPlan.periode.trim()) {
            newErrors.periode = 'La période est obligatoire.';
        }

        if (!newPlan.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (newPlan.description.trim().length < 10) {
            newErrors.description = 'La description doit contenir au moins 10 caractères.';
        }

        if (newPlan.description.trim().length > 500) {
            newErrors.description = 'La description ne peut pas dépasser 500 caractères.';
        }

        // Validation des fonctionnalités
        const filteredFeatures = newPlan.features.filter(f => f.text.trim() !== "");
        if (filteredFeatures.length === 0) {
            newErrors.features = 'Au moins une fonctionnalité est obligatoire.';
        } else {
            filteredFeatures.forEach((feature, index) => {
                if (feature.text.trim().length < 3) {
                    newErrors[`features.${index}.text`] = 'Le texte de la fonctionnalité doit contenir au moins 3 caractères.';
                }
                if (feature.text.trim().length > 255) {
                    newErrors[`features.${index}.text`] = 'Le texte de la fonctionnalité ne peut pas dépasser 255 caractères.';
                }
            });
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
        setNewPlan({
            nom: "",
            prix: "",
            periode: "par mois",
            description: "",
            color_gradient: "from-blue-500 to-cyan-500",
            savings: "",
            features: [{ text: "", included: true }]
        });
    };

    // Fermer le modal d'ajout
    const closeAddModal = () => {
        setIsAddingModalOpen(false);
        setErrors({});
    };

    // Ouvrir le modal d'édition
    const openEditModal = (plan: PricingPlan) => {
        setEditingPlan(plan);
        setNewPlan({
            nom: plan.nom,
            prix: plan.prix,
            periode: plan.periode,
            description: plan.description,
            color_gradient: plan.color_gradient,
            savings: plan.savings || "",
            features: plan.features.length > 0 ? [...plan.features] : [{ text: "", included: true }]
        });
        setErrors({});
        setIsEditingModalOpen(true);
    };

    // Fermer le modal d'édition
    const closeEditModal = () => {
        setEditingPlan(null);
        setIsEditingModalOpen(false);
        setErrors({});
    };

    // Ajouter un nouveau plan
    const handleAddPlan = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        // Filtrer les fonctionnalités vides
        const filteredFeatures = newPlan.features.filter(f => f.text.trim() !== "");

        const formData = {
            ...newPlan,
            features: filteredFeatures
        };

        router.post('/admin/pricing-plans', formData, {
            onSuccess: () => {
                closeAddModal();
                setIsSubmitting(false);
                setErrors({});
                reloadData();
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setErrors(errors);
            },
            preserveScroll: true
        });
    };

    // Modifier un plan
    const handleSaveEdit = () => {
        if (!editingPlan) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        // Filtrer les fonctionnalités vides
        const filteredFeatures = newPlan.features.filter(f => f.text.trim() !== "");

        const formData = {
            ...newPlan,
            features: filteredFeatures,
            _method: 'POST'
        };

        router.post(`/admin/pricing-plans/${editingPlan.id}`, formData, {
            onSuccess: () => {
                closeEditModal();
                setIsSubmitting(false);
                setErrors({});
                reloadData();
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setErrors(errors);
            },
            preserveScroll: true
        });
    };

    // Supprimer un plan
    const handleDeletePlan = (id: number) => {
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
                router.delete(`/admin/pricing-plans/${id}`, {
                    preserveScroll: true,
                    onSuccess: () => reloadData()
                });
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Plans Tarifaires" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Plans Tarifaires
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez vos offres tarifaires et leurs fonctionnalités
                        </p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouveau Plan
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Liste des plans */}
                <div className="grid gap-6">
                    {pricingPlans.map((plan) => (
                        <div
                            key={plan.id}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                        >
                            <div className="flex flex-col gap-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`w-4 h-8 rounded bg-gradient-to-r ${plan.color_gradient}`}></div>
                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                                {plan.nom}
                                            </h3>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-2">
                                            <span className="text-3xl font-bold text-gray-900 dark:text-white">
                                                {plan.prix}
                                            </span>
                                            <span className="text-gray-600 dark:text-gray-400">FCFA</span>
                                            <span className="text-gray-500 dark:text-gray-400 text-sm">{plan.periode}</span>
                                        </div>
                                        {plan.savings && (
                                            <div className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                                                Économisez {plan.savings}
                                            </div>
                                        )}
                                        <p className="text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                                            {plan.description}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2 ml-4">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                            ID: {plan.id}
                                        </span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            {new Date(plan.created_at).toLocaleDateString('fr-FR')}
                                        </span>
                                    </div>
                                </div>

                                {/* Fonctionnalités */}
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <ListChecks size={18} className="text-blue-600 dark:text-blue-400" />
                                        <h4 className="font-medium text-gray-700 dark:text-gray-300">
                                            Fonctionnalités ({plan.features.length})
                                        </h4>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2">
                                        {plan.features.map((feature, index) => (
                                            <div
                                                key={index}
                                                className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
                                                    feature.included
                                                        ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                                                        : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                                                }`}
                                            >
                                                <div className={`w-2 h-2 rounded-full ${
                                                    feature.included ? 'bg-blue-600' : 'bg-gray-400'
                                                }`}></div>
                                                <span className={`text-sm ${
                                                    feature.included
                                                        ? 'text-gray-700 dark:text-gray-300'
                                                        : 'text-gray-500 dark:text-gray-400 line-through'
                                                }`}>
                                                    {feature.text}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <button
                                        onClick={() => openEditModal(plan)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                    >
                                        <Edit size={16} />
                                        Modifier
                                    </button>
                                    <button
                                        onClick={() => handleDeletePlan(plan.id)}
                                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                    >
                                        <Trash2 size={16} />
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {pricingPlans.length === 0 && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <ListChecks className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun plan tarifaire configuré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre premier plan tarifaire pour présenter vos offres.
                        </p>
                        <button
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le premier plan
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
                                            Ajouter un Nouveau Plan Tarifaire
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Remplissez les informations pour créer un nouveau plan tarifaire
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

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom du plan *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.nom}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('nom')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: Essentiel"
                                        />
                                        {hasError('nom') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('nom')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Prix *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.prix}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, prix: e.target.value }));
                                                clearError('prix');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('prix')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: 500.000"
                                        />
                                        {hasError('prix') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('prix')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Période *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.periode}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, periode: e.target.value }));
                                                clearError('periode');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('periode')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: par mois"
                                        />
                                        {hasError('periode') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('periode')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Économie
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.savings}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, savings: e.target.value }));
                                                clearError('savings');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('savings')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                            placeholder="Ex: 23%"
                                        />
                                        {hasError('savings') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('savings')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newPlan.description}
                                        onChange={(e) => {
                                            setNewPlan(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Description du plan..."
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Couleur *
                                    </label>
                                    <select
                                        value={newPlan.color_gradient}
                                        onChange={(e) => {
                                            setNewPlan(prev => ({ ...prev, color_gradient: e.target.value }));
                                            clearError('color_gradient');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('color_gradient')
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
                                    {hasError('color_gradient') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('color_gradient')}
                                        </p>
                                    )}
                                    <div className="mt-2 flex items-center gap-2">
                                        <div className={`w-6 h-6 rounded ${selectedColorOption?.preview || 'bg-gradient-to-r from-blue-500 to-cyan-500'}`}></div>
                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                            Aperçu de la couleur sélectionnée
                                        </span>
                                    </div>
                                </div>

                                {/* Fonctionnalités */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fonctionnalités *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addFeature}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('features') && (
                                        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
                                            {getError('features')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newPlan.features.map((feature, index) => (
                                            <div key={index} className="flex gap-3 items-start">
                                                <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3">
                                                    <div className="md:col-span-10">
                                                        <input
                                                            type="text"
                                                            value={feature.text}
                                                            onChange={(e) => {
                                                                updateFeature(index, 'text', e.target.value);
                                                                clearError(`features.${index}.text`);
                                                            }}
                                                            placeholder="Ex: 1 Agent de sécurité qualifié"
                                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                hasError(`features.${index}.text`)
                                                                    ? 'border-red-500 focus:border-red-500'
                                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                            }`}
                                                        />
                                                        {hasError(`features.${index}.text`) && (
                                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                {getError(`features.${index}.text`)}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="md:col-span-2 flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => updateFeature(index, 'included', !feature.included)}
                                                            className={`flex-1 px-3 py-2 rounded-lg transition-colors flex items-center justify-center ${
                                                                feature.included
                                                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                                                    : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                                                            }`}
                                                            title={feature.included ? 'Inclus' : 'Non inclus'}
                                                        >
                                                            {feature.included ? <Check size={16} /> : <XIcon size={16} />}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeFeature(index)}
                                                            disabled={newPlan.features.length <= 1}
                                                            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10"
                                                            title="Supprimer"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleAddPlan}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Ajout en cours...' : 'Ajouter le plan'}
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
            {isEditingModalOpen && editingPlan && (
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
                                            Modifier le Plan Tarifaire
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Modifiez les informations du plan tarifaire existant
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

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom du plan *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.nom}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, nom: e.target.value }));
                                                clearError('nom');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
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
                                            Prix *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.prix}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, prix: e.target.value }));
                                                clearError('prix');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('prix')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('prix') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('prix')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Période *
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.periode}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, periode: e.target.value }));
                                                clearError('periode');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('periode')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('periode') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('periode')}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Économie
                                        </label>
                                        <input
                                            type="text"
                                            value={newPlan.savings}
                                            onChange={(e) => {
                                                setNewPlan(prev => ({ ...prev, savings: e.target.value }));
                                                clearError('savings');
                                            }}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasError('savings')
                                                    ? 'border-red-500 focus:border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                            }`}
                                        />
                                        {hasError('savings') && (
                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                {getError('savings')}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newPlan.description}
                                        onChange={(e) => {
                                            setNewPlan(prev => ({ ...prev, description: e.target.value }));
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

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Couleur *
                                    </label>
                                    <select
                                        value={newPlan.color_gradient}
                                        onChange={(e) => {
                                            setNewPlan(prev => ({ ...prev, color_gradient: e.target.value }));
                                            clearError('color_gradient');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('color_gradient')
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
                                    {hasError('color_gradient') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('color_gradient')}
                                        </p>
                                    )}
                                    <div className="mt-2 flex items-center gap-2">
                                        <div className={`w-6 h-6 rounded ${selectedColorOption?.preview || 'bg-gradient-to-r from-blue-500 to-cyan-500'}`}></div>
                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                            Aperçu de la couleur sélectionnée
                                        </span>
                                    </div>
                                </div>

                                {/* Fonctionnalités */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Fonctionnalités *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={addFeature}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>

                                    {hasError('features') && (
                                        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
                                            {getError('features')}
                                        </p>
                                    )}

                                    <div className="space-y-3">
                                        {newPlan.features.map((feature, index) => (
                                            <div key={index} className="flex gap-3 items-start">
                                                <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3">
                                                    <div className="md:col-span-10">
                                                        <input
                                                            type="text"
                                                            value={feature.text}
                                                            onChange={(e) => {
                                                                updateFeature(index, 'text', e.target.value);
                                                                clearError(`features.${index}.text`);
                                                            }}
                                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                hasError(`features.${index}.text`)
                                                                    ? 'border-red-500 focus:border-red-500'
                                                                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                            }`}
                                                        />
                                                        {hasError(`features.${index}.text`) && (
                                                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                {getError(`features.${index}.text`)}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="md:col-span-2 flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => updateFeature(index, 'included', !feature.included)}
                                                            className={`flex-1 px-3 py-2 rounded-lg transition-colors flex items-center justify-center ${
                                                                feature.included
                                                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                                                    : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                                                            }`}
                                                            title={feature.included ? 'Inclus' : 'Non inclus'}
                                                        >
                                                            {feature.included ? <Check size={16} /> : <XIcon size={16} />}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeFeature(index)}
                                                            disabled={newPlan.features.length <= 1}
                                                            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10"
                                                            title="Supprimer"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                </div>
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
                                    {isSubmitting ? 'Mise à jour...' : 'Mettre à jour le plan'}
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
