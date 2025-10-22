import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, X, Building, Phone, Mail, MapPin, Clock, Link, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Footer',
        href: '/admin/footer',
    },
];

interface Footer {
    id: number;
    nom_entreprise: string;
    slogan: string;
    description: string;
    telephone: string;
    email: string;
    adresse: string;
    horaires: string;
    liens_services: string[];
    created_at: string;
    updated_at: string;
}

interface PageProps {
    footer: Footer;
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export default function Footer() {
    const { props } = usePage<PageProps>();
    const { footer: initialFooter, flash, errors } = props;

    const [footer, setFooter] = useState<Footer | null>(initialFooter);
    const [isEditing, setIsEditing] = useState(!initialFooter);
    const [formData, setFormData] = useState({
        nom_entreprise: "",
        slogan: "",
        description: "",
        telephone: "",
        email: "",
        adresse: "",
        horaires: "",
        liens_services: [""],
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // Synchroniser les données avec les props
    useEffect(() => {
        if (initialFooter) {
            setFooter(initialFooter);
            setFormData({
                nom_entreprise: initialFooter.nom_entreprise || "",
                slogan: initialFooter.slogan || "",
                description: initialFooter.description || "",
                telephone: initialFooter.telephone || "",
                email: initialFooter.email || "",
                adresse: initialFooter.adresse || "",
                horaires: initialFooter.horaires || "",
                liens_services: initialFooter.liens_services && initialFooter.liens_services.length > 0
                    ? initialFooter.liens_services
                    : [""],
            });
        }
    }, [initialFooter]);

    // Gérer les messages flash et erreurs
    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                title: 'Succès!',
                text: flash.success,
                icon: 'success',
                timer: 3000,
                showConfirmButton: false,
            });
            setFormErrors({});
        }

        if (flash?.error) {
            Swal.fire({
                title: 'Erreur!',
                text: flash.error,
                icon: 'error',
                timer: 5000,
            });
        }

        // Gérer les erreurs de validation
        if (errors) {
            setFormErrors(errors);

            // Afficher une alerte pour les erreurs générales
            const generalErrors = Object.keys(errors)
                .filter(key => !key.includes('liens_services'))
                .map(key => errors[key]);

            if (generalErrors.length > 0) {
                Swal.fire({
                    title: 'Erreurs de validation',
                    html: generalErrors.join('<br>'),
                    icon: 'error',
                    timer: 6000,
                });
            }
        }
    }, [flash, errors]);

    // Fonction pour obtenir le message d'erreur d'un champ
    const getFieldError = (fieldName: string): string => {
        return formErrors[fieldName] || '';
    };

    // Fonction pour vérifier si un champ a une erreur
    const hasFieldError = (fieldName: string): boolean => {
        return !!formErrors[fieldName];
    };

    // Ajouter un lien service
    const addLienService = () => {
        setFormData(prev => ({
            ...prev,
            liens_services: [...prev.liens_services, ""]
        }));
        // Nettoyer les erreurs des liens services
        const newErrors = { ...formErrors };
        Object.keys(newErrors).forEach(key => {
            if (key.startsWith('liens_services')) {
                delete newErrors[key];
            }
        });
        setFormErrors(newErrors);
    };

    // Mettre à jour un lien service
    const updateLienService = (index: number, value: string) => {
        const newLiens = [...formData.liens_services];
        newLiens[index] = value;
        setFormData(prev => ({
            ...prev,
            liens_services: newLiens
        }));
        // Nettoyer l'erreur spécifique de ce champ
        if (formErrors[`liens_services.${index}`]) {
            const newErrors = { ...formErrors };
            delete newErrors[`liens_services.${index}`];
            setFormErrors(newErrors);
        }
    };

    // Supprimer un lien service
    const removeLienService = (index: number) => {
        if (formData.liens_services.length > 1) {
            const newLiens = formData.liens_services.filter((_, i) => i !== index);
            setFormData(prev => ({
                ...prev,
                liens_services: newLiens
            }));
            // Nettoyer les erreurs des liens services
            const newErrors = { ...formErrors };
            Object.keys(newErrors).forEach(key => {
                if (key.startsWith('liens_services')) {
                    delete newErrors[key];
                }
            });
            setFormErrors(newErrors);
        }
    };

    // Valider le formulaire côté client
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        // Validation des champs requis
        if (!formData.nom_entreprise.trim()) {
            newErrors.nom_entreprise = 'Le nom de l\'entreprise est obligatoire.';
        }

        if (!formData.slogan.trim()) {
            newErrors.slogan = 'Le slogan est obligatoire.';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'La description est obligatoire.';
        }

        if (!formData.telephone.trim()) {
            newErrors.telephone = 'Le numéro de téléphone est obligatoire.';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'L\'adresse email est obligatoire.';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'L\'adresse email doit être valide.';
        }

        if (!formData.adresse.trim()) {
            newErrors.adresse = 'L\'adresse est obligatoire.';
        }

        if (!formData.horaires.trim()) {
            newErrors.horaires = 'Les horaires sont obligatoires.';
        }

        // Validation des liens services
        const filteredServices = formData.liens_services.filter(service => service.trim() !== "");
        if (filteredServices.length === 0) {
            newErrors.liens_services = 'Au moins un service doit être spécifié.';
        } else {
            formData.liens_services.forEach((service, index) => {
                if (service.trim() && service.length > 255) {
                    newErrors[`liens_services.${index}`] = 'Le nom d\'un service ne doit pas dépasser 255 caractères.';
                }
            });
        }

        setFormErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Sauvegarder les modifications
    const handleSave = () => {
        // Validation côté client
        if (!validateForm()) {
            Swal.fire({
                title: 'Erreurs de validation',
                text: 'Veuillez corriger les erreurs dans le formulaire.',
                icon: 'error',
                timer: 4000,
            });
            return;
        }

        setIsSubmitting(true);

        // Filtrer les liens vides
        const filteredServices = formData.liens_services.filter(service => service.trim() !== "");

        const dataToSubmit = {
            ...formData,
            liens_services: filteredServices,
        };

       if (footer) {
    // Mise à jour - utiliser PUT
    router.put(`/admin/footer/${footer.id}`, dataToSubmit, {
        onSuccess: (page) => {
            setFooter(page.props.footer as Footer);
            setIsEditing(false);
            setIsSubmitting(false);
            setFormErrors({});
        },
        onError: (errors) => {
            setIsSubmitting(false);
        },
        preserveScroll: true
    });
} else {
    // Création - utiliser POST
    router.post('/admin/footer', dataToSubmit, {
        onSuccess: (page) => {
            setFooter(page.props.footer as Footer);
            setIsEditing(false);
            setIsSubmitting(false);
            setFormErrors({});
        },
        onError: (errors) => {
            setIsSubmitting(false);
        },
        preserveScroll: true
    });
}
    };

    // Annuler l'édition
    const handleCancel = () => {
        if (footer) {
            setFormData({
                nom_entreprise: footer.nom_entreprise || "",
                slogan: footer.slogan || "",
                description: footer.description || "",
                telephone: footer.telephone || "",
                email: footer.email || "",
                adresse: footer.adresse || "",
                horaires: footer.horaires || "",
                liens_services: footer.liens_services && footer.liens_services.length > 0
                    ? footer.liens_services
                    : [""],
            });
            setIsEditing(false);
        } else {
            setFormData({
                nom_entreprise: "",
                slogan: "",
                description: "",
                telephone: "",
                email: "",
                adresse: "",
                horaires: "",
                liens_services: [""],
            });
        }
        setFormErrors({});
    };

    // Supprimer le footer
    const handleDelete = () => {
        if (!footer) return;

        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Cette action supprimera définitivement le footer !",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/footer/${footer.id}`, {
                    onSuccess: () => {
                        setFooter(null);
                        setFormData({
                            nom_entreprise: "",
                            slogan: "",
                            description: "",
                            telephone: "",
                            email: "",
                            adresse: "",
                            horaires: "",
                            liens_services: [""],
                        });
                        setFormErrors({});
                    },
                    preserveScroll: true
                });
            }
        });
    };

    // Composant pour afficher les erreurs de champ
    const ErrorMessage = ({ message }: { message: string }) => (
        <div className="flex items-center gap-1 mt-1 text-red-600 dark:text-red-400 text-sm">
            <AlertCircle size={14} />
            <span>{message}</span>
        </div>
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion du Footer" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion du Footer
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Configurez les informations du pied de page de votre site
                        </p>
                    </div>
                    {footer && !isEditing && (
                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsEditing(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                            >
                                <Edit size={20} />
                                Modifier le Footer
                            </button>
                            <button
                                onClick={handleDelete}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                            >
                                <Trash2 size={20} />
                                Supprimer
                            </button>
                        </div>
                    )}
                </div>

                {/* Formulaire */}
                {isEditing ? (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {footer ? 'Modifier le footer' : 'Créer le footer'}
                            </h3>
                            <button
                                onClick={handleCancel}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-8">
                            {/* Informations entreprise */}
                            <div>
                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                                    <Building size={20} className="mr-2" />
                                    Informations Entreprise
                                </h4>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Nom de l'entreprise *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.nom_entreprise}
                                            onChange={(e) => setFormData(prev => ({ ...prev, nom_entreprise: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('nom_entreprise')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Ex: Bata Multi Service"
                                        />
                                        {hasFieldError('nom_entreprise') && (
                                            <ErrorMessage message={getFieldError('nom_entreprise')} />
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Slogan *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.slogan}
                                            onChange={(e) => setFormData(prev => ({ ...prev, slogan: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('slogan')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Ex: Sécurité & Gardiennage Professionnel"
                                        />
                                        {hasFieldError('slogan') && (
                                            <ErrorMessage message={getFieldError('slogan')} />
                                        )}
                                    </div>

                                    <div className="lg:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Description *
                                        </label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                            rows={3}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('description')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Description de votre entreprise..."
                                        />
                                        {hasFieldError('description') && (
                                            <ErrorMessage message={getFieldError('description')} />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Informations de contact */}
                            <div>
                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                                    <Phone size={20} className="mr-2" />
                                    Informations de Contact
                                </h4>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Téléphone *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.telephone}
                                            onChange={(e) => setFormData(prev => ({ ...prev, telephone: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('telephone')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Ex: +225 27 20 21 22 23"
                                        />
                                        {hasFieldError('telephone') && (
                                            <ErrorMessage message={getFieldError('telephone')} />
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('email')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Ex: contact@batamultiservice.ci"
                                        />
                                        {hasFieldError('email') && (
                                            <ErrorMessage message={getFieldError('email')} />
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Adresse *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.adresse}
                                            onChange={(e) => setFormData(prev => ({ ...prev, adresse: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('adresse')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Ex: Tour BMS, Plateau Abidjan"
                                        />
                                        {hasFieldError('adresse') && (
                                            <ErrorMessage message={getFieldError('adresse')} />
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Horaires *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.horaires}
                                            onChange={(e) => setFormData(prev => ({ ...prev, horaires: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                hasFieldError('horaires')
                                                    ? 'border-red-500 dark:border-red-400'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="Ex: 24h/24 - 7j/7"
                                        />
                                        {hasFieldError('horaires') && (
                                            <ErrorMessage message={getFieldError('horaires')} />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Liens services */}
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                        <Link size={20} className="mr-2" />
                                        Liens Services
                                    </h4>
                                    <button
                                        type="button"
                                        onClick={addLienService}
                                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                    >
                                        <Plus size={16} />
                                        Ajouter
                                    </button>
                                </div>

                                {hasFieldError('liens_services') && (
                                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                        <ErrorMessage message={getFieldError('liens_services')} />
                                    </div>
                                )}

                                <div className="space-y-3">
                                    {formData.liens_services.map((service, index) => (
                                        <div key={index} className="flex gap-3 items-start">
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    value={service}
                                                    onChange={(e) => updateLienService(index, e.target.value)}
                                                    placeholder="Ex: Gardiennage Professionnel"
                                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                                                        hasFieldError(`liens_services.${index}`)
                                                            ? 'border-red-500 dark:border-red-400'
                                                            : 'border-gray-300 dark:border-gray-600'
                                                    }`}
                                                />
                                                {hasFieldError(`liens_services.${index}`) && (
                                                    <ErrorMessage message={getFieldError(`liens_services.${index}`)} />
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeLienService(index)}
                                                disabled={formData.liens_services.length <= 1}
                                                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10 mt-2"
                                                title="Supprimer"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <button
                                onClick={handleSave}
                                disabled={isSubmitting}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                            >
                                <Save size={20} />
                                {isSubmitting ? 'Sauvegarde...' : footer ? 'Mettre à jour' : 'Créer le footer'}
                            </button>
                            <button
                                onClick={handleCancel}
                                disabled={isSubmitting}
                                className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <X size={20} />
                                Annuler
                            </button>
                        </div>
                    </div>
                ) : footer ? (
                    // Mode affichage
                    <div className="grid gap-6">
                        {/* Aperçu du footer */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Aperçu du Footer
                            </h3>
                            <div className="bg-gradient-to-br from-gray-900 to-blue-900 text-white rounded-lg p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                    {/* Company */}
                                    <div className="col-span-1 lg:col-span-2">
                                        <div className="flex items-center space-x-4 mb-6">
                                            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl flex items-center justify-center">
                                                <span className="text-white font-bold text-xl">BMS</span>
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold">{footer.nom_entreprise}</h3>
                                                <p className="text-blue-200">{footer.slogan}</p>
                                            </div>
                                        </div>
                                        <p className="text-blue-200 leading-relaxed mb-6">
                                            {footer.description}
                                        </p>
                                    </div>

                                    {/* Services */}
                                    <div>
                                        <h4 className="text-lg font-semibold mb-6">Nos Services</h4>
                                        <ul className="space-y-3 text-blue-200">
                                            {footer.liens_services && footer.liens_services.length > 0 ? (
                                                footer.liens_services.slice(0, 5).map((service, index) => (
                                                    <li key={index}>
                                                        <a href="#services" className="hover:text-white transition-colors duration-300 flex items-center space-x-2">
                                                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                                                            <span>{service}</span>
                                                        </a>
                                                    </li>
                                                ))
                                            ) : (
                                                <li className="text-blue-300 italic">Aucun service configuré</li>
                                            )}
                                        </ul>
                                    </div>

                                    {/* Contact Footer */}
                                    <div>
                                        <h4 className="text-lg font-semibold mb-6">Contact Rapide</h4>
                                        <address className="not-italic text-blue-200 space-y-3">
                                            <div className="flex items-center space-x-3">
                                                <Phone size={16} />
                                                <span>{footer.telephone}</span>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <Mail size={16} />
                                                <span>{footer.email}</span>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <MapPin size={16} />
                                                <span>{footer.adresse}</span>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <Clock size={16} />
                                                <span>{footer.horaires}</span>
                                            </div>
                                        </address>
                                    </div>
                                </div>

                                <div className="border-t border-white/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                                    <p className="text-blue-200">
                                       &copy; {new Date().getFullYear()} Bata Multi Service. Tous droits réservés.

                                    </p>
                                    <div className="flex space-x-6 text-sm text-blue-200">
                                        <a href="#" className="hover:text-white transition-colors duration-300">Mentions légales</a>
                                        <a href="#" className="hover:text-white transition-colors duration-300">Confidentialité</a>
                                        <a href="#" className="hover:text-white transition-colors duration-300">CGV</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    // Aucun footer configuré
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <Building className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun footer configuré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Configurez votre premier footer pour personnaliser le pied de page de votre site.
                        </p>
                        <button
                            onClick={() => setIsEditing(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le footer
                        </button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
