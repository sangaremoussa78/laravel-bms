import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Save, MapPin, Clock, Mail, Phone, Building, Plus, X } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Informations du Secrétariat',
        href: '/admin/secretariat/informations',
    },
];

interface Horaire {
    jour: string;
    heures: string;
    est_ferme?: boolean;
}

interface Informations {
    id?: number;
    horaires: Horaire[];
    adresse: string;
    localisation_bureau: string;
    informations_complementaires?: string;
    email_contact: string;
    telephone_contact: string;
    created_at?: string;
    updated_at?: string;
}

interface PageProps {
    informations: Informations;
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

// Fonction utilitaire pour normaliser les horaires
const normalizeHoraires = (horaires: any): Horaire[] => {
    if (!horaires) {
        return [];
    }

    if (Array.isArray(horaires)) {
        return horaires.map(horaire => ({
            jour: horaire.jour || '',
            heures: horaire.heures || '',
            est_ferme: Boolean(horaire.est_ferme)
        }));
    }

    return [];
};

export default function SecretariatInformations() {
    const { props } = usePage<PageProps>();
    const { informations: initialInformations, flash, errors: serverErrors = {} } = props;

    // Normaliser les données initiales
    const normalizedInitialInformations = {
        horaires: normalizeHoraires(initialInformations?.horaires),
        adresse: initialInformations?.adresse || '',
        localisation_bureau: initialInformations?.localisation_bureau || '',
        informations_complementaires: initialInformations?.informations_complementaires || '',
        email_contact: initialInformations?.email_contact || '',
        telephone_contact: initialInformations?.telephone_contact || '',
        id: initialInformations?.id,
        created_at: initialInformations?.created_at,
        updated_at: initialInformations?.updated_at
    };

    const [informations, setInformations] = useState<Informations>(normalizedInitialInformations);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

    const saveModalRef = useRef<HTMLDivElement>(null);

    // Jours de la semaine prédéfinis
    const joursSemaine = [
        'Lundi',
        'Mardi',
        'Mercredi',
        'Jeudi',
        'Vendredi',
        'Samedi',
        'Dimanche'
    ];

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
    }, [isSaveModalOpen]);

    // Initialiser les horaires si vide ou non défini
    useEffect(() => {
        if (!informations.horaires || informations.horaires.length === 0) {
            setInformations(prev => ({
                ...prev,
                horaires: joursSemaine.map(jour => ({
                    jour,
                    heures: '09:00 - 17:00',
                    est_ferme: false
                }))
            }));
        }
    }, []);

    // Effacer les erreurs quand on modifie un champ
    const clearError = (field: string) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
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

    // Ouvrir le modal de sauvegarde
    const openSaveModal = () => {
        setIsSaveModalOpen(true);
    };

    // Fermer le modal de sauvegarde
    const closeSaveModal = () => {
        setIsSaveModalOpen(false);
    };

    // Gérer les horaires
    const addHoraire = () => {
        setInformations(prev => ({
            ...prev,
            horaires: [
                ...prev.horaires,
                { jour: '', heures: '', est_ferme: false }
            ]
        }));
    };

    const removeHoraire = (index: number) => {
        if (informations.horaires.length > 1) {
            setInformations(prev => ({
                ...prev,
                horaires: prev.horaires.filter((_, i) => i !== index)
            }));
        }
    };

    const updateHoraire = (index: number, field: keyof Horaire, value: any) => {
        setInformations(prev => ({
            ...prev,
            horaires: prev.horaires.map((horaire, i) =>
                i === index ? { ...horaire, [field]: value } : horaire
            )
        }));
        clearError('horaires');
    };

    // Validation du formulaire
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!informations.adresse.trim()) {
            newErrors.adresse = 'L\'adresse est obligatoire.';
        }

        if (!informations.localisation_bureau.trim()) {
            newErrors.localisation_bureau = 'La localisation du bureau est obligatoire.';
        }

        if (!informations.email_contact.trim()) {
            newErrors.email_contact = 'L\'email de contact est obligatoire.';
        } else if (!/\S+@\S+\.\S+/.test(informations.email_contact)) {
            newErrors.email_contact = 'L\'email doit être valide.';
        }

        if (!informations.telephone_contact.trim()) {
            newErrors.telephone_contact = 'Le téléphone de contact est obligatoire.';
        }

        // Validation des horaires
        informations.horaires.forEach((horaire, index) => {
            if (!horaire.jour.trim()) {
                newErrors[`horaires.${index}.jour`] = 'Le jour est obligatoire.';
            }
            if (!horaire.heures.trim() && !horaire.est_ferme) {
                newErrors[`horaires.${index}.heures`] = 'Les horaires sont obligatoires lorsque le jour n\'est pas fermé.';
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return false;
        }

        return true;
    };

    // Soumettre le formulaire
    const handleSubmit = () => {
        if (!validateForm()) {
            closeSaveModal();
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();

        // Ajouter les horaires
        informations.horaires.forEach((horaire, index) => {
            formData.append(`horaires[${index}][jour]`, horaire.jour);
            formData.append(`horaires[${index}][heures]`, horaire.heures);
            formData.append(`horaires[${index}][est_ferme]`, horaire.est_ferme ? '1' : '0');
        });

        formData.append('adresse', informations.adresse);
        formData.append('localisation_bureau', informations.localisation_bureau);
        if (informations.informations_complementaires) {
            formData.append('informations_complementaires', informations.informations_complementaires);
        }
        formData.append('email_contact', informations.email_contact);
        formData.append('telephone_contact', informations.telephone_contact);

        router.post('/admin/secretariat/informations', formData, {
            onSuccess: () => {
                setIsSubmitting(false);
                closeSaveModal();
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setErrors(errors);
                closeSaveModal();
            },
            preserveScroll: true
        });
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Informations du Secrétariat" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Informations du Secrétariat
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les informations générales et les horaires d'ouverture
                        </p>
                    </div>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Formulaire */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Colonne de gauche - Horaires */}
                    <div className="space-y-6">
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                                    <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Horaires d'ouverture
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        Définissez les horaires d'ouverture par jour
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {informations.horaires.map((horaire, index) => (
                                    <div key={index} className="flex gap-3 items-start">
                                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                    Jour
                                                </label>
                                                <input
                                                    type="text"
                                                    value={horaire.jour}
                                                    onChange={(e) => updateHoraire(index, 'jour', e.target.value)}
                                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                        hasError(`horaires.${index}.jour`)
                                                            ? 'border-red-500 focus:border-red-500'
                                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                    }`}
                                                    placeholder="Ex: Lundi"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                    Horaires
                                                </label>
                                                <input
                                                    type="text"
                                                    value={horaire.heures}
                                                    onChange={(e) => updateHoraire(index, 'heures', e.target.value)}
                                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                        hasError(`horaires.${index}.heures`)
                                                            ? 'border-red-500 focus:border-red-500'
                                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                    }`}
                                                    placeholder="Ex: 9h-12h, 14h-18h"
                                                />
                                            </div>
                                            <div className="flex items-end gap-3">
                                                <div className="flex items-center h-10">
                                                    <input
                                                        type="checkbox"
                                                        id={`ferme-${index}`}
                                                        checked={horaire.est_ferme || false}
                                                        onChange={(e) => updateHoraire(index, 'est_ferme', e.target.checked)}
                                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                    />
                                                    <label htmlFor={`ferme-${index}`} className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                                        Fermé
                                                    </label>
                                                </div>
                                                {informations.horaires.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeHoraire(index)}
                                                        className="px-2 py-2 text-red-600 hover:text-red-700 border border-red-300 hover:border-red-400 rounded-lg transition-colors"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    onClick={addHoraire}
                                    className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Plus size={20} />
                                    Ajouter un autre jour
                                </button>
                            </div>
                        </div>

                        {/* Informations complémentaires */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                                    <Building className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Informations complémentaires
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        Informations supplémentaires sur le secrétariat
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Informations complémentaires
                                </label>
                                <textarea
                                    value={informations.informations_complementaires || ''}
                                    onChange={(e) => {
                                        setInformations(prev => ({ ...prev, informations_complementaires: e.target.value }));
                                        clearError('informations_complementaires');
                                    }}
                                    rows={4}
                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                        hasError('informations_complementaires')
                                            ? 'border-red-500 focus:border-red-500'
                                            : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                    }`}
                                    placeholder="Informations supplémentaires (fermetures exceptionnelles, modalités d'accueil, etc.)"
                                />
                                {hasError('informations_complementaires') && (
                                    <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                        {getError('informations_complementaires')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Colonne de droite - Contact et Localisation */}
                    <div className="space-y-6">
                        {/* Localisation */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                                    <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Localisation
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        Adresse et emplacement du bureau
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Adresse complète *
                                    </label>
                                    <textarea
                                        value={informations.adresse}
                                        onChange={(e) => {
                                            setInformations(prev => ({ ...prev, adresse: e.target.value }));
                                            clearError('adresse');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('adresse')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Adresse complète du secrétariat"
                                    />
                                    {hasError('adresse') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('adresse')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Localisation du bureau *
                                    </label>
                                    <input
                                        type="text"
                                        value={informations.localisation_bureau}
                                        onChange={(e) => {
                                            setInformations(prev => ({ ...prev, localisation_bureau: e.target.value }));
                                            clearError('localisation_bureau');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('localisation_bureau')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Bâtiment A, Bureau 204, 2ème étage"
                                    />
                                    {hasError('localisation_bureau') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('localisation_bureau')}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Contact */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                                    <Mail className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Contact
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        Coordonnées de contact du secrétariat
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Email de contact *
                                    </label>
                                    <input
                                        type="email"
                                        value={informations.email_contact}
                                        onChange={(e) => {
                                            setInformations(prev => ({ ...prev, email_contact: e.target.value }));
                                            clearError('email_contact');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('email_contact')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="contact@exemple.com"
                                    />
                                    {hasError('email_contact') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('email_contact')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Téléphone de contact *
                                    </label>
                                    <input
                                        type="text"
                                        value={informations.telephone_contact}
                                        onChange={(e) => {
                                            setInformations(prev => ({ ...prev, telephone_contact: e.target.value }));
                                            clearError('telephone_contact');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('telephone_contact')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="+33 1 23 45 67 89"
                                    />
                                    {hasError('telephone_contact') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('telephone_contact')}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Aperçu des horaires */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Aperçu des horaires
                            </h3>
                            <div className="space-y-2">
                                {informations.horaires.map((horaire, index) => (
                                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                                        <span className="font-medium text-gray-700 dark:text-gray-300">
                                            {horaire.jour}
                                        </span>
                                        <span className={`text-sm ${horaire.est_ferme ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>
                                            {horaire.est_ferme ? 'Fermé' : horaire.heures}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bouton de sauvegarde */}
                <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={openSaveModal}
                        className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Save size={20} />
                        Sauvegarder les informations
                    </button>
                </div>

                {/* Message si aucune information n'est configurée */}
                {!informations.id && (
                    <div className="rounded-xl border border-yellow-200 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-900/20 p-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-yellow-800 dark:text-yellow-200 font-semibold">
                                    Aucune information configurée
                                </h4>
                                <p className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
                                    Remplissez le formulaire ci-dessus pour configurer les informations du secrétariat.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal de confirmation de sauvegarde */}
            {isSaveModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-full p-4">
                        {/* Overlay transparent - NE FERME PAS le modal au clic */}
                        <div className="fixed inset-0 bg-transparent transition-opacity"></div>

                        {/* Modal */}
                        <div
                            ref={saveModalRef}
                            className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-700"
                        >
                            {/* En-tête du modal */}
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-b border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex justify-between items-center">
                                    <div className="flex-1 text-center">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Confirmer la sauvegarde
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Voulez-vous sauvegarder les modifications apportées aux informations du secrétariat ?
                                        </p>
                                    </div>
                                    <button
                                        onClick={closeSaveModal}
                                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors ml-4"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Save className="w-8 h-8 text-green-600 dark:text-green-400" />
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                                        Les informations du secrétariat seront mises à jour et visibles par les utilisateurs.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                >
                                    <Save size={20} />
                                    {isSubmitting ? 'Sauvegarde en cours...' : 'Confirmer la sauvegarde'}
                                </button>
                                <button
                                    onClick={closeSaveModal}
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
