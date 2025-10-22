import { useState } from 'react';
import SectionHeader from '@/components/Welcome/SectionHeader';

// Type TypeScript basé sur votre modèle Equipement
interface EquipementData {
    id: number;
    image: string;
    nom: string;
    description: string;
    caracteristiques: string[];
    avantages: string[];
}

interface EquipmentSectionProps {
    equipementsData?: EquipementData[];
}

export default function EquipmentSection({ equipementsData }: EquipmentSectionProps) {
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const categories = [
        { label: "Surveillance", id: "surveillance" },
        { label: "Protection", id: "protection" },
        { label: "Alarme", id: "alarme" },
        { label: "Contrôle Accès", id: "acces" },
        { label: "Communication", id: "communication" }
    ];

    if (!equipementsData || equipementsData.length === 0) {
        return (
            <section id="equipements" className="py-20 bg-gradient-to-br from-blue-50 to-gray-50 relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <p>Chargement des équipements...</p>
                </div>
            </section>
        );
    }

    // Calcul de la pagination
    const totalPages = Math.ceil(equipementsData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentEquipment = equipementsData.slice(startIndex, endIndex);

    // Fonction pour changer de page
    const goToPage = (page: number) => {
        setCurrentPage(page);
        // Scroll vers le haut de la section pour une meilleure UX
        document.getElementById('equipements')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section id="equipements" className="py-20 bg-gradient-to-br from-blue-50 to-gray-50 relative overflow-hidden">
            {/* Éléments décoratifs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-gray-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête marketing */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-full text-lg font-semibold mb-6 shadow-lg">
                        🛡️ Solutions Clé en Main
                    </div>
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Des Équipements et Agents de
                        <span className="text-blue-600"> Sécurité Professionnelle</span>
                    </h2>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        Technologie de pointe et expertise humaine pour protéger votre entreprise,
                        vos biens et votre tranquillité d'esprit
                    </p>
                </div>

                {/* Grille des équipements */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                    {currentEquipment.map((equipement, index) => (
                        <EquipmentCard
                            key={equipement.id}
                            equipement={equipement}
                            index={index}
                        />
                    ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center space-x-4">
                        {/* Bouton Précédent */}
                        <button
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                                currentPage === 1
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                            }`}
                        >
                            ← Précédent
                        </button>

                        {/* Indicateur de page */}
                        <div className="flex items-center space-x-2">
                            <span className="text-gray-700 font-medium">
                                Page <span className="text-blue-600 font-bold">{currentPage}</span> sur {totalPages}
                            </span>
                        </div>

                        {/* Bouton Suivant */}
                        <button
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                                currentPage === totalPages
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                            }`}
                        >
                            Suivant →
                        </button>
                    </div>
                )}

                {/* Indicateur d'éléments affichés */}
                <div className="text-center mt-6">
                    <p className="text-gray-600 text-sm">
                        Affichage des équipements {startIndex + 1} à {Math.min(endIndex, equipementsData.length)} sur {equipementsData.length}
                    </p>
                </div>
            </div>
        </section>
    );
}

function EquipmentCard({ equipement, index }: { equipement: EquipementData; index: number }) {
    // Fonction helper pour convertir les caractéristiques en tableau
    const getFeaturesArray = (features: any): string[] => {
        if (Array.isArray(features)) {
            return features;
        }
        if (typeof features === 'string') {
            try {
                const parsed = JSON.parse(features);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                // Si ce n'est pas du JSON valide, traiter comme une chaîne simple
                return features.split(',').map((item: string) => item.trim());
            }
        }
        return [];
    };

    // Fonction helper pour convertir les avantages en tableau
    const getAvantagesArray = (avantages: any): string[] => {
        if (Array.isArray(avantages)) {
            return avantages;
        }
        if (typeof avantages === 'string') {
            try {
                const parsed = JSON.parse(avantages);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                // Si ce n'est pas du JSON valide, traiter comme une chaîne simple
                return avantages.split(',').map((item: string) => item.trim());
            }
        }
        return [];
    };

    const features = getFeaturesArray(equipement.caracteristiques);
    const avantages = getAvantagesArray(equipement.avantages);

    return (
        <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100">
            {/* En-tête de la carte */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                <h3 className="text-xl font-bold mb-2">{equipement.nom}</h3>
            </div>

            {/* Image illustrative */}
            <div className="h-64 bg-gray-100 overflow-hidden relative">
                {/* Image principale */}
                <img
                    src={equipement.image}
                    alt={equipement.nom}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                        // Cacher l'image en erreur et montrer le fallback
                        e.currentTarget.style.display = 'none';
                        const fallback = document.getElementById(`fallback-${index}`);
                        if (fallback) fallback.style.display = 'flex';
                    }}
                />

                {/* Fallback visuel - prend toute la div */}
                <div
                    id={`fallback-${index}`}
                    className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center hidden"
                >
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center">
                            <img src="https://media.ouest-france.fr/v1/pictures/MjAyNTAxN2FiNTQwMzAyM2Y3YzAwZDYwNWIzNjI3Y2JmZTZhZTA?width=1260&height=708&focuspoint=50%2C25&cropresize=1&client_id=bpeditorial&sign=628399a8906cd16ca1e928b5d1973b582df715b6e808f7bf48cb7b5e81f2da62" alt="" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenu */}
            <div className="p-6">
                <p className="text-gray-600 mb-6 leading-relaxed border-l-4 border-blue-500 pl-4">
                    {equipement.description}
                </p>

                {/* Caractéristiques techniques */}
                {features.length > 0 && (
                    <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                            Équipements inclus
                        </h4>
                        <div className="space-y-2">
                            {features.map((feature: string, idx: number) => (
                                <div key={idx} className="flex items-center text-gray-700">
                                    <span className="text-blue-500 mr-3">•</span>
                                    <span className="text-sm">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Avantages clients */}
                {avantages.length > 0 && (
                    <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                            Avantages pour votre entreprise
                        </h4>
                        <div className="space-y-2">
                            {avantages.map((avantage: string, idx: number) => (
                                <div key={idx} className="flex items-center text-gray-700">
                                    <span className="text-green-500 mr-3">✓</span>
                                    <span className="text-sm font-medium">{avantage}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
