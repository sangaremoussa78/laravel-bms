// pages/RecrutementDetail.tsx
import { Head, usePage } from '@inertiajs/react';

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

interface RecrutementDetailPageProps {
    poste: PosteRecrutement;
    footerData: any;
    [key: string]: unknown;
}

export default function RecrutementDetail() {
    const {
        poste
    } = usePage<RecrutementDetailPageProps>().props;

    // Fonction pour formater la date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Vérifier si la date limite est proche
    const isDateProche = (dateString: string) => {
        const date = new Date(dateString);
        const aujourdhui = new Date();
        const diffTime = date.getTime() - aujourdhui.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7 && diffDays >= 0;
    };

    return (
        <>
            <Head title={`${poste.titre} - Bata Multi Service`}>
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
                            <span className="text-gray-900">{poste.titre}</span>
                        </nav>
                    </div>
                </section>

                {/* En-tête du poste */}
                <section className="py-8 bg-white">
                    <div className="container mx-auto px-6 max-w-4xl">
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                <span>Département: {poste.departement}</span>
                                <span>•</span>
                                <span>Type de contrat: {poste.type_contrat}</span>
                                <span>•</span>
                                <span>Localisation: {poste.localisation}</span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                {poste.titre}
                            </h1>

                            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                                <span>Postes disponibles: {poste.nombre_poste}</span>
                                <span>Niveau d'expérience: {poste.niveau_experience}</span>
                                <span className={`font-medium ${isDateProche(poste.date_limite) ? 'text-red-600' : 'text-gray-900'}`}>
                                    Date limite: {formatDate(poste.date_limite)}
                                </span>
                            </div>

                            {isDateProche(poste.date_limite) && (
                                <div className="text-red-600 text-sm font-medium">
                                    ⚠️ Cette offre se termine bientôt
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Contenu détaillé - Background gris avec contenu blanc */}
                <section className="py-8 bg-gray-50">
                    <div className="container mx-auto px-6 max-w-4xl">
                        <div className="bg-white p-6 space-y-8">
                            {/* Description */}
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    Description du poste
                                </h2>
                                <div className="prose prose-gray max-w-none">
                                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                        {poste.description}
                                    </p>
                                </div>
                            </div>

                            {/* Responsabilités */}
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    Missions et responsabilités
                                </h2>
                                <ul className="space-y-3">
                                    {poste.responsabilites.map((responsabilite, index) => (
                                        <li key={index} className="flex items-start space-x-3 text-gray-700 leading-relaxed">
                                            <span className="text-gray-400 mt-1">•</span>
                                            <span>{responsabilite}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Qualifications */}
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    Profil recherché
                                </h2>
                                <ul className="space-y-3">
                                    {poste.qualifications.map((qualification, index) => (
                                        <li key={index} className="flex items-start space-x-3 text-gray-700 leading-relaxed">
                                            <span className="text-gray-400 mt-1">•</span>
                                            <span>{qualification}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Avantages */}
                            {poste.avantages && poste.avantages.length > 0 && (
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                        Avantages
                                    </h2>
                                    <ul className="space-y-3">
                                        {poste.avantages.map((avantage, index) => (
                                            <li key={index} className="flex items-start space-x-3 text-gray-700 leading-relaxed">
                                                <span className="text-gray-400 mt-1">•</span>
                                                <span>{avantage}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Informations complémentaires */}
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    Informations complémentaires
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <div>
                                            <span className="font-semibold text-gray-900">Type de contrat:</span>
                                            <span className="ml-2 text-gray-700">{poste.type_contrat}</span>
                                        </div>
                                        <div>
                                            <span className="font-semibold text-gray-900">Localisation:</span>
                                            <span className="ml-2 text-gray-700">{poste.localisation}</span>
                                        </div>

                                    </div>
                                    <div className="space-y-2">
                                        <div>
                                            <span className="font-semibold text-gray-900">Nombre de postes:</span>
                                            <span className="ml-2 text-gray-700">{poste.nombre_poste}</span>
                                        </div>
                                        <div>
                                            <span className="font-semibold text-gray-900">Niveau d'expérience:</span>
                                            <span className="ml-2 text-gray-700">{poste.niveau_experience}</span>
                                        </div>
                                        <div>
                                            <span className="font-semibold text-gray-900">Date limite:</span>
                                            <span className="ml-2 text-gray-700">{formatDate(poste.date_limite)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="border-t border-gray-200 pt-8">
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <a
                                        href={`/recrutement/${poste.id}/postuler`}
                                        className="px-8 py-4 bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors duration-300 text-center text-lg"
                                    >
                                        Postuler à cette offre
                                    </a>

                                    <a
                                        href="/recrutement"
                                        className="px-8 py-4 bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors duration-300 text-center text-lg"
                                    >
                                        Retour aux offres
                                    </a>
                                </div>

                                <div className="mt-4 text-sm text-gray-500">
                                    <p>
                                        Vous serez redirigé vers notre formulaire de candidature sécurisé.
                                    </p>
                                </div>
                            </div>

                            {/* Informations de contact */}
                            <div className="bg-gray-50 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    Questions ?
                                </h3>
                                <p className="text-gray-600">
                                    Pour toute question concernant cette offre, veuillez contacter notre service des ressources humaines.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section autres offres */}
                <section className="py-12 bg-white">
                    <div className="container mx-auto px-6">
                        <div className="max-w-4xl mx-auto">
                            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                                Autres opportunités
                            </h2>
                            <div className="text-center">
                                <a
                                    href="/recrutement"
                                    className="px-6 py-3 bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors duration-300"
                                >
                                    Voir toutes nos offres d'emploi
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                <Footer />
            </div>
        </>
    );
}
