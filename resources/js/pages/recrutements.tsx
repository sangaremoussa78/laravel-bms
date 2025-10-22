// pages/Recrutement.tsx
import { Head, usePage } from '@inertiajs/react';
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

interface RecrutementPageProps {
    postesRecrutement?: PosteRecrutement[];
    footerData: any;
    [key: string]: unknown;
}

export default function Recrutements() {
    const {
        postesRecrutement = []
    } = usePage<RecrutementPageProps>().props;

    // État pour la pagination
    const [currentPage, setCurrentPage] = useState(1);
    const postsPerPage = 5;

    // Fonction pour formater la date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Pagination
    const indexOfLastPost = currentPage * postsPerPage;
    const indexOfFirstPost = indexOfLastPost - postsPerPage;
    const currentPosts = postesRecrutement.slice(indexOfFirstPost, indexOfLastPost);
    const totalPages = Math.ceil(postesRecrutement.length / postsPerPage);

    // Fonction pour changer de page
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    return (
        <>
            <Head title="Bata Multi Service - Recrutement">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                <Header />

                {/* Section Hero Recrutement */}
                <section className="py-20 bg-white mt-30">
                    <div className="container mx-auto px-6">
                        <div className="text-center mb-20">
                            <div className="text-gray-500 text-sm font-medium mb-6">
                                CARRIÈRES & OPPORTUNITÉS
                            </div>
                            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                                Rejoignez Notre Équipe
                            </h2>
                            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                                Découvrez nos offres d'emploi et participez à l'aventure Bata Multi Service.
                                Nous recrutons les talents de demain.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section Liste des Postes avec Pagination - Background différent */}
                <section className="py-10 bg-gray-50">
                    <div className="container mx-auto px-6 max-w-4xl">
                        {postesRecrutement.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="text-6xl mb-6">📭</div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                                    Aucun poste disponible pour le moment
                                </h3>
                                <p className="text-gray-600 max-w-md mx-auto">
                                    Nous n'avons pas d'offres d'emploi actives en ce moment.
                                    Revenez régulièrement pour découvrir nos nouvelles opportunités.
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Liste verticale des postes */}
                                <div className="space-y-8 mb-12">
                                    {currentPosts.map((poste) => (
                                        <div key={poste.id} className="space-y-6 bg-white p-6">
                                            {/* En-tête du poste */}
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                                    <span>Département: {poste.departement}</span>
                                                    <span>•</span>
                                                    <span>Type: {poste.type_contrat}</span>
                                                    <span>•</span>
                                                    <span>Localisation: {poste.localisation}</span>
                                                </div>

                                                <h3 className="text-2xl font-bold text-gray-900">
                                                    {poste.titre}
                                                </h3>

                                                <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                                                    <span>Postes disponibles: {poste.nombre_poste}</span>
                                                    <span>Niveau d'expérience: {poste.niveau_experience}</span>
                                                    <span>Date limite: {formatDate(poste.date_limite)}</span>
                                                </div>
                                            </div>

                                            {/* Description */}
                                            <div>
                                                <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                                    Description du poste
                                                </h4>
                                                <p className="text-gray-700 leading-relaxed">
                                                    {poste.description}
                                                </p>
                                            </div>

                                            {/* Responsabilités */}
                                            <div>
                                                <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                                    Missions principales
                                                </h4>
                                                <ul className="space-y-2">
                                                    {poste.responsabilites.map((responsabilite, index) => (
                                                        <li key={index} className="text-gray-600 leading-relaxed">
                                                            • {responsabilite}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* Qualifications */}
                                            {poste.qualifications.length > 0 && (
                                                <div>
                                                    <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                                        Profil recherché
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {poste.qualifications.map((qualification, index) => (
                                                            <li key={index} className="text-gray-600 leading-relaxed">
                                                                • {qualification}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Avantages */}
                                            {poste.avantages.length > 0 && (
                                                <div>
                                                    <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                                        Avantages
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {poste.avantages.map((avantage, index) => (
                                                            <li key={index} className="text-gray-600 leading-relaxed">
                                                                • {avantage}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Actions */}
                                            <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                                <a
                                                    href={`/recrutement/${poste.id}/postuler`}
                                                    className="px-6 py-3 bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors duration-300 text-center"
                                                >
                                                    Postuler maintenant
                                                </a>

                                                <a
                                                    href={`/recrutement/${poste.id}`}
                                                    className="px-6 py-3 bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors duration-300 text-center"
                                                >
                                                    Voir les détails complets
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center space-x-2 mb-12">
                                        {/* Bouton Précédent */}
                                        <button
                                            onClick={() => currentPage > 1 && paginate(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className={`px-4 py-2 text-sm ${
                                                currentPage === 1
                                                    ? 'text-gray-400 cursor-not-allowed'
                                                    : 'text-gray-700 hover:text-gray-900'
                                            }`}
                                        >
                                            ← Précédent
                                        </button>

                                        {/* Numéros de page */}
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                            <button
                                                key={page}
                                                onClick={() => paginate(page)}
                                                className={`px-3 py-1 text-sm ${
                                                    currentPage === page
                                                        ? 'text-gray-900 font-semibold'
                                                        : 'text-gray-600 hover:text-gray-900'
                                                }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        {/* Bouton Suivant */}
                                        <button
                                            onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className={`px-4 py-2 text-sm ${
                                                currentPage === totalPages
                                                    ? 'text-gray-400 cursor-not-allowed'
                                                    : 'text-gray-700 hover:text-gray-900'
                                            }`}
                                        >
                                            Suivant →
                                        </button>
                                    </div>
                                )}

                                {/* Indicateur de pagination */}
                                <div className="text-center text-gray-500 text-sm mb-8">
                                    Affichage des postes {indexOfFirstPost + 1} à {Math.min(indexOfLastPost, postesRecrutement.length)}
                                    sur {postesRecrutement.length} au total
                                </div>
                            </>
                        )}
                    </div>
                </section>


                <Footer />
            </div>
        </>
    );
}
