import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, X, MapPin, Clock, Phone, Mail, ChevronLeft, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Contacts',
        href: '/admin/contact',
    },
];

interface Contact {
    id: number;
    titre: string;
    details: string;
    ville: string;
    horaires: string;
    description: string;
    couleur: string;
    ordre: number;
    est_actif: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    data: Contact[];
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
    contacts: PaginationData;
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
const COULEUR_OPTIONS = [
    { value: 'from-blue-500 to-cyan-500', label: 'Bleu → Cyan', preview: 'bg-gradient-to-r from-blue-500 to-cyan-500' },
    { value: 'from-green-500 to-emerald-500', label: 'Vert → Émeraude', preview: 'bg-gradient-to-r from-green-500 to-emerald-500' },
    { value: 'from-purple-500 to-pink-500', label: 'Violet → Rose', preview: 'bg-gradient-to-r from-purple-500 to-pink-500' },
    { value: 'from-orange-500 to-red-500', label: 'Orange → Rouge', preview: 'bg-gradient-to-r from-orange-500 to-red-500' },
    { value: 'from-amber-500 to-yellow-500', label: 'Ambre → Jaune', preview: 'bg-gradient-to-r from-amber-500 to-yellow-500' },
    { value: 'from-indigo-500 to-blue-500', label: 'Indigo → Bleu', preview: 'bg-gradient-to-r from-indigo-500 to-blue-500' },
];

export default function ContactsAdmin() {
    const { props } = usePage<PageProps>();
    const { contacts: initialContacts, flash, errors: serverErrors = {}, filters } = props;

    const [contacts, setContacts] = useState<PaginationData>(initialContacts);
    const [editingContact, setEditingContact] = useState<Contact | null>(null);
    const [newContact, setNewContact] = useState({
        titre: "",
        details: "",
        ville: "",
        horaires: "",
        description: "",
        couleur: "from-blue-500 to-cyan-500",
        ordre: 0
    });
    const [isAdding, setIsAdding] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [perPage, setPerPage] = useState(filters?.perPage || 10);

    // Synchroniser les contacts avec les props
    useEffect(() => {
        setContacts(initialContacts);
    }, [initialContacts]);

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

    // Validation côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!newContact.titre.trim()) {
            newErrors.titre = 'Le titre est obligatoire.';
        }

        if (!newContact.details.trim()) {
            newErrors.details = 'Les détails sont obligatoires.';
        }

        if (!newContact.ville.trim()) {
            newErrors.ville = 'La ville est obligatoire.';
        }

        if (!newContact.horaires.trim()) {
            newErrors.horaires = 'Les horaires sont obligatoires.';
        }

        if (!newContact.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!newContact.couleur.trim()) {
            newErrors.couleur = 'La couleur est obligatoire.';
        }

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
        router.get('/admin/contact', { perPage: newPerPage }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    // Ajouter un nouveau contact
    const handleAddContact = () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        router.post('/admin/contact', newContact, {
            onSuccess: () => {
                setIsAdding(false);
                setNewContact({
                    titre: "",
                    details: "",
                    ville: "",
                    horaires: "",
                    description: "",
                    couleur: "from-blue-500 to-cyan-500",
                    ordre: 0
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

    // Modifier un contact
    const handleEditContact = (contact: Contact) => {
        setEditingContact(contact);
        setNewContact({
            titre: contact.titre,
            details: contact.details,
            ville: contact.ville,
            horaires: contact.horaires,
            description: contact.description,
            couleur: contact.couleur,
            ordre: contact.ordre
        });
        setErrors({});
    };

    const handleSaveEdit = () => {
        if (!editingContact) return;

        if (!validateForm()) return;

        setIsSubmitting(true);

        const formData = {
            ...newContact,
            _method: 'POST'
        };

        router.post(`/admin/contact/${editingContact.id}`, formData, {
            onSuccess: () => {
                setEditingContact(null);
                setNewContact({
                    titre: "",
                    details: "",
                    ville: "",
                    horaires: "",
                    description: "",
                    couleur: "from-blue-500 to-cyan-500",
                    ordre: 0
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

    // Supprimer un contact
    const handleDeleteContact = (id: number) => {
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
                router.delete(`/admin/contact/${id}`, {
                    preserveScroll: true,
                    onError: () => {
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression du contact',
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
        setNewContact({
            titre: "",
            details: "",
            ville: "",
            horaires: "",
            description: "",
            couleur: "from-blue-500 to-cyan-500",
            ordre: 0
        });
        setErrors({});
    };

    // Annuler l'édition
    const handleCancelEdit = () => {
        setEditingContact(null);
        setNewContact({
            titre: "",
            details: "",
            ville: "",
            horaires: "",
            description: "",
            couleur: "from-blue-500 to-cyan-500",
            ordre: 0
        });
        setErrors({});
    };

    // Obtenir l'icône appropriée selon le titre
    const getContactIcon = (titre: string) => {
        if (titre.includes('Siège') || titre.includes('Adresse')) return <MapPin size={16} className="text-blue-600" />;
        if (titre.includes('Téléphone') || titre.includes('Standard')) return <Phone size={16} className="text-green-600" />;
        if (titre.includes('Email') || titre.includes('Mail')) return <Mail size={16} className="text-purple-600" />;
        if (titre.includes('Urgence')) return <Phone size={16} className="text-red-600" />;
        return <MapPin size={16} className="text-gray-600" />;
    };

    // Tronquer le texte pour l'affichage dans le tableau
    const truncateText = (text: string, maxLength: number = 50) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Contacts" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Contacts
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les informations de contact de votre entreprise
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
                        Nouveau Contact
                    </button>
                </div>

                {/* Résumé des erreurs */}
                {hasErrors() && <ErrorSummary />}

                {/* Formulaire d'ajout */}
                {isAdding && (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Ajouter un nouveau contact
                            </h3>
                            <button
                                onClick={handleCancelAdd}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Titre *
                                    </label>
                                    <input
                                        type="text"
                                        value={newContact.titre}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, titre: e.target.value }));
                                            clearError('titre');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('titre')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Siège Principal"
                                    />
                                    {hasError('titre') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('titre')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Détails *
                                    </label>
                                    <input
                                        type="text"
                                        value={newContact.details}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, details: e.target.value }));
                                            clearError('details');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('details')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Tour BMS, Avenue Chardy, Plateau"
                                    />
                                    {hasError('details') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('details')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Ville *
                                    </label>
                                    <input
                                        type="text"
                                        value={newContact.ville}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, ville: e.target.value }));
                                            clearError('ville');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('ville')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Abidjan, Côte d'Ivoire"
                                    />
                                    {hasError('ville') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('ville')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Horaires *
                                    </label>
                                    <input
                                        type="text"
                                        value={newContact.horaires}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, horaires: e.target.value }));
                                            clearError('horaires');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('horaires')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Lun - Ven: 8h - 18h | Sam: 9h - 13h"
                                    />
                                    {hasError('horaires') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('horaires')}
                                        </p>
                                    )}
                                </div>

                                <div className="lg:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newContact.description}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, description: e.target.value }));
                                            clearError('description');
                                        }}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('description')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="Ex: Notre siège social où vous pouvez nous rencontrer pour des consultations en personne"
                                    />
                                    {hasError('description') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('description')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Couleur du dégradé *
                                    </label>
                                    <select
                                        value={newContact.couleur}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, couleur: e.target.value }));
                                            clearError('couleur');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('couleur')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                    >
                                        {COULEUR_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="mt-2 flex gap-2">
                                        {COULEUR_OPTIONS.map((option) => (
                                            <div
                                                key={option.value}
                                                className={`w-6 h-6 rounded cursor-pointer border-2 ${
                                                    newContact.couleur === option.value
                                                    ? 'border-blue-500'
                                                    : 'border-gray-300'
                                                }`}
                                                onClick={() => {
                                                    setNewContact(prev => ({ ...prev, couleur: option.value }));
                                                    clearError('couleur');
                                                }}
                                            >
                                                <div className={`w-full h-full rounded ${option.preview}`}></div>
                                            </div>
                                        ))}
                                    </div>
                                    {hasError('couleur') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('couleur')}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Ordre d'affichage
                                    </label>
                                    <input
                                        type="number"
                                        value={newContact.ordre}
                                        onChange={(e) => {
                                            setNewContact(prev => ({ ...prev, ordre: parseInt(e.target.value) || 0 }));
                                            clearError('ordre');
                                        }}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                            hasError('ordre')
                                                ? 'border-red-500 focus:border-red-500'
                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                        }`}
                                        placeholder="0"
                                    />
                                    {hasError('ordre') && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            {getError('ordre')}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <button
                                onClick={handleAddContact}
                                disabled={isSubmitting}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                            >
                                <Save size={20} />
                                {isSubmitting ? 'Ajout en cours...' : 'Ajouter le contact'}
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
                        Affichage de {contacts.from} à {contacts.to} sur {contacts.total} contact(s)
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

                {/* Tableau des contacts */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm transition-colors duration-300">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Détails
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Ville
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Horaires
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Ordre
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
                                {contacts.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                                <MapPin className="w-12 h-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium mb-1">Aucun contact trouvé</p>
                                                <p className="text-sm">Commencez par ajouter votre premier contact</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    contacts.data.map((contact) => (
                                        <tr
                                            key={contact.id}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                                        >
                                            {editingContact?.id === contact.id ? (
                                                // Mode édition - Prend toute la largeur du tableau
                                                <td colSpan={7} className="px-6 py-4">
                                                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                                                        <div className="flex justify-between items-center mb-6">
                                                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                                Modifier le contact
                                                            </h4>
                                                            <button
                                                                onClick={handleCancelEdit}
                                                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                                            >
                                                                <X size={24} />
                                                            </button>
                                                        </div>

                                                        <div className="space-y-6">
                                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                                        Titre *
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={newContact.titre}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, titre: e.target.value }));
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
                                                                        Détails *
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={newContact.details}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, details: e.target.value }));
                                                                            clearError('details');
                                                                        }}
                                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                            hasError('details')
                                                                                ? 'border-red-500 focus:border-red-500'
                                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                                        }`}
                                                                    />
                                                                    {hasError('details') && (
                                                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                            {getError('details')}
                                                                        </p>
                                                                    )}
                                                                </div>

                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                                        Ville *
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={newContact.ville}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, ville: e.target.value }));
                                                                            clearError('ville');
                                                                        }}
                                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                            hasError('ville')
                                                                                ? 'border-red-500 focus:border-red-500'
                                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                                        }`}
                                                                    />
                                                                    {hasError('ville') && (
                                                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                            {getError('ville')}
                                                                        </p>
                                                                    )}
                                                                </div>

                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                                        Horaires *
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        value={newContact.horaires}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, horaires: e.target.value }));
                                                                            clearError('horaires');
                                                                        }}
                                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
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

                                                                <div className="lg:col-span-2">
                                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                                        Description *
                                                                    </label>
                                                                    <textarea
                                                                        value={newContact.description}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, description: e.target.value }));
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
                                                                        Couleur du dégradé *
                                                                    </label>
                                                                    <select
                                                                        value={newContact.couleur}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, couleur: e.target.value }));
                                                                            clearError('couleur');
                                                                        }}
                                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                            hasError('couleur')
                                                                                ? 'border-red-500 focus:border-red-500'
                                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                                        }`}
                                                                    >
                                                                        {COULEUR_OPTIONS.map((option) => (
                                                                            <option key={option.value} value={option.value}>
                                                                                {option.label}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    {hasError('couleur') && (
                                                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                            {getError('couleur')}
                                                                        </p>
                                                                    )}
                                                                </div>

                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                                        Ordre d'affichage
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        value={newContact.ordre}
                                                                        onChange={(e) => {
                                                                            setNewContact(prev => ({ ...prev, ordre: parseInt(e.target.value) || 0 }));
                                                                            clearError('ordre');
                                                                        }}
                                                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                                            hasError('ordre')
                                                                                ? 'border-red-500 focus:border-red-500'
                                                                                : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                                                                        }`}
                                                                    />
                                                                    {hasError('ordre') && (
                                                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                                                            {getError('ordre')}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-3 mt-6 pt-4 border-t border-blue-200 dark:border-blue-700">
                                                            <button
                                                                onClick={handleSaveEdit}
                                                                disabled={isSubmitting}
                                                                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                                            >
                                                                <Save size={20} />
                                                                {isSubmitting ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                                                            </button>
                                                            <button
                                                                onClick={handleCancelEdit}
                                                                disabled={isSubmitting}
                                                                className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                                            >
                                                                <X size={20} />
                                                                Annuler
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                            ) : (
                                                // Mode affichage normal
                                                <>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-4 h-8 rounded-lg ${contact.couleur}`}></div>
                                                            <div className="flex items-center gap-2">
                                                                {getContactIcon(contact.titre)}
                                                                <div>
                                                                    <div className="font-medium text-gray-900 dark:text-white">
                                                                        {contact.titre}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                        ID: {contact.id}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="max-w-xs">
                                                            <div className="text-gray-900 dark:text-white text-sm mb-1">
                                                                {truncateText(contact.details, 60)}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                {truncateText(contact.description, 80)}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <MapPin size={16} className="text-gray-400" />
                                                            <span className="text-gray-900 dark:text-white text-sm">
                                                                {contact.ville}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <Clock size={16} className="text-gray-400" />
                                                            <span className="text-gray-900 dark:text-white text-sm">
                                                                {truncateText(contact.horaires, 40)}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-gray-900 dark:text-white text-sm font-medium">
                                                            {contact.ordre}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-gray-900 dark:text-white text-sm">
                                                            {new Date(contact.created_at).toLocaleDateString('fr-FR')}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => handleEditContact(contact)}
                                                                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                                title="Modifier"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteContact(contact.id)}
                                                                className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200"
                                                                title="Supprimer"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {contacts.data.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            Page {contacts.current_page} sur {contacts.last_page}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Bouton précédent */}
                            <button
                                onClick={() => handlePageChange(contacts.prev_page_url)}
                                disabled={!contacts.prev_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    contacts.prev_page_url
                                        ? 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {/* Liens de pagination */}
                            <div className="flex items-center gap-1">
                                {contacts.links.slice(1, -1).map((link, index) => (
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
                                onClick={() => handlePageChange(contacts.next_page_url)}
                                disabled={!contacts.next_page_url}
                                className={`p-2 rounded-lg border transition-colors duration-200 ${
                                    contacts.next_page_url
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
        </AppLayout>
    );
}
