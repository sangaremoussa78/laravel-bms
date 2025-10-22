// pages/RecrutementPostuler.tsx
import { Head, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

// Import des composants
import Header from '@/components/Welcome/Header';
import Footer from '@/components/Welcome/Footer';

// Définition des types pour les modèles
interface PosteRecrutement {
    id: number;
    titre: string;
    type_contrat: string;
    departement: string;
    localisation: string;
    salaire: string;
    date_limite: string;
    description: string;
    responsabilites: string[];
    qualifications: string[];
    avantages: string[];
    niveau_experience: string;
    nombre_poste: number;
    est_actif: boolean;
    ordre_affichage: number;
    created_at: string;
}

interface RecrutementPostulerPageProps {
    poste: PosteRecrutement;
    footerData: any;
    [key: string]: unknown;
}

export default function RecrutementPostuler() {
    const {
        poste
    } = usePage<RecrutementPostulerPageProps>().props;

    // États du formulaire
    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        telephone: '',
        adresse: '',
        niveauEtude: '',
        referenceOffre: poste.titre
    });

    const [cvFile, setCvFile] = useState<File | null>(null);
    const [diplomeFile, setDiplomeFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Options pour le niveau d'étude
    const niveauxEtude = [
        { value: '', label: 'Sélectionnez votre niveau d\'étude' },
        { value: 'pas_diplome', label: 'Pas de diplôme' },
        { value: 'def', label: 'DEF' },
        { value: 'bac', label: 'Bac' },
        { value: 'bt1', label: 'BT1' },
        { value: 'bt2', label: 'BT2' },
        { value: 'licence', label: 'Licence' },
        { value: 'master', label: 'Master' },
        { value: 'doctorat', label: 'Doctorat' },
        { value: 'autre', label: 'Autre' }
    ];

    // Vérifier si un diplôme est requis
    const diplomeRequis = formData.niveauEtude && formData.niveauEtude !== 'pas_diplome';

    // Fonction pour formater la date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Gestion des changements du formulaire
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Gestion des fichiers
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (file: File | null) => void) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    // Soumission du formulaire avec Inertia
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Validation côté client
        if (diplomeRequis && !diplomeFile) {
            alert('Le diplôme est obligatoire pour le niveau d\'étude sélectionné.');
            setIsSubmitting(false);
            return;
        }

        // Création FormData pour l'envoi des fichiers
        const submitData = new FormData();

        // Ajout des données du formulaire
        Object.entries(formData).forEach(([key, value]) => {
            submitData.append(key, value);
        });

        // Ajout des fichiers
        if (cvFile) submitData.append('cv', cvFile);
        if (diplomeFile) submitData.append('diplome', diplomeFile);

        // CORRECTION : Utilisation de la méthode route().post() d'Inertia
        router.post(`/recrutement/${poste.id}/candidater`, submitData, {
            forceFormData: true, // Important pour les uploads de fichiers
            onSuccess: () => {
                // Redirection vers la page de confirmation
                window.location.href = `/recrutement/${poste.id}/confirmation`;
            },
            onError: (errors) => {
                // Gestion des erreurs de validation
                if (errors) {
                    Object.values(errors).forEach((error: any) => {
                        alert(error);
                    });
                } else {
                    alert('Une erreur est survenue lors de l\'envoi de votre candidature.');
                }
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <>
            <Head title={`Postuler - ${poste.titre} - Bata Multi Service`}>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                <Header />

                {/* Navigation */}
                <section className="bg-gray-50 py-4 mt-30">
                    <div className="container mx-auto px-6">
                        <nav className="text-sm">
                            <a href="/recrutement" className="text-gray-600 hover:text-gray-900">
                                Recrutement
                            </a>
                            <span className="mx-2 text-gray-400">/</span>
                            <a href={`/recrutement/${poste.id}`} className="text-gray-600 hover:text-gray-900">
                                {poste.titre}
                            </a>
                            <span className="mx-2 text-gray-400">/</span>
                            <span className="text-gray-900">Postuler</span>
                        </nav>
                    </div>
                </section>

                {/* En-tête */}
                <section className="py-8 bg-white">
                    <div className="container mx-auto px-6 max-w-4xl">
                        <div className="space-y-4">
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                Postuler à l'offre
                            </h1>
                            <p className="text-xl text-gray-600">
                                {poste.titre}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                <span>Département: {poste.departement}</span>
                                <span>•</span>
                                <span>Localisation: {poste.localisation}</span>
                                <span>•</span>
                                <span>Date limite: {formatDate(poste.date_limite)}</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Formulaire de candidature */}
                <section className="py-8 bg-gray-50">
                    <div className="container mx-auto px-6 max-w-4xl">
                        <div className="bg-white p-6">
                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Informations personnelles */}
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                        Informations personnelles
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-2">
                                                Prénom *
                                            </label>
                                            <input
                                                type="text"
                                                id="prenom"
                                                name="prenom"
                                                required
                                                value={formData.prenom}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                                                Nom *
                                            </label>
                                            <input
                                                type="text"
                                                id="nom"
                                                name="nom"
                                                required
                                                value={formData.nom}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="telephone" className="block text-sm font-medium text-gray-700 mb-2">
                                                Téléphone *
                                            </label>
                                            <input
                                                type="tel"
                                                id="telephone"
                                                name="telephone"
                                                required
                                                value={formData.telephone}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label htmlFor="niveauEtude" className="block text-sm font-medium text-gray-700 mb-2">
                                                Niveau d'étude *
                                            </label>
                                            <select
                                                id="niveauEtude"
                                                name="niveauEtude"
                                                required
                                                value={formData.niveauEtude}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                            >
                                                {niveauxEtude.map((niveau) => (
                                                    <option key={niveau.value} value={niveau.value}>
                                                        {niveau.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Adresse */}
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                        Adresse
                                    </h2>
                                    <div className="grid grid-cols-1 gap-6">
                                        <div>
                                            <label htmlFor="adresse" className="block text-sm font-medium text-gray-700 mb-2">
                                                Adresse complète *
                                            </label>
                                            <input
                                                type="text"
                                                id="adresse"
                                                name="adresse"
                                                required
                                                value={formData.adresse}
                                                onChange={handleInputChange}
                                                placeholder="Votre adresse complète"
                                                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Documents requis */}
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                        Documents requis
                                    </h2>
                                    <div className="space-y-6">
                                        <div>
                                            <label htmlFor="cv" className="block text-sm font-medium text-gray-700 mb-2">
                                                CV (PDF, DOC, DOCX) *
                                            </label>
                                            <input
                                                type="file"
                                                id="cv"
                                                name="cv"
                                                required
                                                accept=".pdf,.doc,.docx"
                                                onChange={(e) => handleFileChange(e, setCvFile)}
                                                className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                            />
                                            <p className="text-sm text-gray-500 mt-1">
                                                Formats acceptés: PDF, DOC, DOCX (max. 5MB)
                                            </p>
                                        </div>

                                        {/* Diplôme - conditionnel */}
                                        {diplomeRequis && (
                                            <div>
                                                <label htmlFor="diplome" className="block text-sm font-medium text-gray-700 mb-2">
                                                    Diplôme (PDF, JPG, PNG) *
                                                </label>
                                                <input
                                                    type="file"
                                                    id="diplome"
                                                    name="diplome"
                                                    required
                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                    onChange={(e) => handleFileChange(e, setDiplomeFile)}
                                                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-gray-500"
                                                />
                                                <p className="text-sm text-gray-500 mt-1">
                                                    Formats acceptés: PDF, JPG, PNG (max. 5MB)
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Consentement */}
                                <div className="bg-gray-50 p-6">
                                    <div className="flex items-start space-x-3">
                                        <input
                                            type="checkbox"
                                            id="consentement"
                                            name="consentement"
                                            required
                                            className="mt-1"
                                        />
                                        <label htmlFor="consentement" className="text-sm text-gray-700">
                                            J'accepte que mes données personnelles soient traitées dans le cadre de ma candidature.
                                            Ces données ne seront utilisées qu'à des fins de recrutement et conservées conformément
                                            à notre politique de confidentialité.
                                        </label>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-8 py-4 bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors duration-300 disabled:bg-blue-300 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma candidature'}
                                    </button>

                                    <a
                                        href={`/recrutement/${poste.id}`}
                                        className="px-8 py-4 bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors duration-300 text-center"
                                    >
                                        Retour à l'offre
                                    </a>
                                </div>
                            </form>
                        </div>
                    </div>
                </section>

                <Footer />
            </div>
        </>
    );
}
