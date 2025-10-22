import { useState, useEffect } from "react";

// Type TypeScript basé sur votre modèle Annexe
interface AnnexeData {
    id: number;
    nom: string;
    ville: string;
    adresse: string;
    telephone: string;
    manager: string;
    heures: string;
    color: string;
    urgence_24h: boolean;
    email?: string; // Optionnel, vous pouvez l'ajouter au modèle si nécessaire
}

interface AnnexesProps {
    annexesData?: AnnexeData[];
}

export default function Annexes({ annexesData }: AnnexesProps) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Utiliser les données dynamiques ou les données par défaut
    const annexes = annexesData && annexesData.length > 0 ? annexesData : [];

    const nextSlide = () => {
        if (annexes.length === 0) return;
        setCurrentSlide((prev) => (prev + 1) % annexes.length);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    const prevSlide = () => {
        if (annexes.length === 0) return;
        setCurrentSlide((prev) => (prev === 0 ? annexes.length - 1 : prev - 1));
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    useEffect(() => {
        let slideInterval: NodeJS.Timeout;

        if (isAutoPlaying && annexes.length > 0) {
            slideInterval = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % annexes.length);
            }, 5000);
        }

        return () => {
            if (slideInterval) clearInterval(slideInterval);
        };
    }, [isAutoPlaying, annexes.length]);

    // Calculer les statistiques
    const totalAnnexes = annexes.length;
    const totalAgents = totalAnnexes * 20; // Estimation basée sur vos données
    const annexes24h = annexes.filter(annexe => annexe.urgence_24h).length;

    if (!annexesData || annexes.length === 0) {
        return (
            <section id="annexes" className="py-20 bg-white relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <p>Chargement des informations des annexes...</p>
                </div>
            </section>
        );
    }

    return (
        <section id="annexes" className="py-20 bg-white relative overflow-hidden">
            {/* Éléments décoratifs subtils */}
            <div className="absolute top-0 left-0 w-72 h-72 bg-blue-50 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob"></div>
            <div className="absolute top-0 right-0 w-72 h-72 bg-purple-50 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-cyan-50 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob animation-delay-4000"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête élégant */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full text-lg font-semibold mb-6 shadow-lg hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105 cursor-pointer">
                        <span className="w-2 h-2 bg-white rounded-full mr-3 animate-ping"></span>
                        🗺️ Réseau National
                    </div>
                    <h2 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
                        Nos{' '}
                        <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                            Annexes
                        </span>
                    </h2>
                    <p className="text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        Un maillage territorial <span className="font-semibold text-blue-600">complet</span> pour une intervention
                        <span className="font-semibold text-purple-600"> rapide et efficace</span> partout en Côte d'Ivoire
                    </p>
                </div>

                {/* Carte interactive et statistiques */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* Statistiques */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 backdrop-blur-sm bg-opacity-95">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">📊 Couverture Nationale</h3>
                            <div className="space-y-6">
                                {[
                                    { icon: "🏢", label: "Annexes Actives", value: `${totalAnnexes}+`, color: "from-blue-500 to-cyan-500" },
                                    { icon: "👥", label: "Agents Déployés", value: `${totalAgents}+`, color: "from-green-500 to-emerald-500" },
                                    { icon: "🕒", label: "Annexes 24h/24", value: `${annexes24h}`, color: "from-orange-500 to-red-500" },
                                ].map((stat, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50/80 to-white/80 rounded-2xl hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                                        <div className="flex items-center space-x-4">
                                            <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                                <span className="text-white text-lg">{stat.icon}</span>
                                            </div>
                                            <div>
                                                <div className="text-gray-600 text-sm">{stat.label}</div>
                                                <div className="text-xl font-bold text-gray-900">{stat.value}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Carousel principal */}
                    <div className="lg:col-span-2">
                        <div className="relative bg-white rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 overflow-hidden backdrop-blur-sm bg-opacity-95">
                            <div className="overflow-hidden rounded-2xl">
                                <div
                                    className="flex transition-transform duration-700 ease-in-out"
                                    style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                                >
                                    {annexes.map((annex, index) => (
                                        <div key={annex.id} className="w-full flex-shrink-0">
                                            <div className="grid grid-cols-1 lg:grid-cols-2 min-h-96">
                                                {/* Informations - TOUJOURS EN BLEU */}
                                                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-8 text-white flex flex-col justify-center relative overflow-hidden">
                                                    {/* Effet de brillance */}
                                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                                                    <div className="relative z-10">
                                                        {/* Header */}
                                                        <div className="mb-6">
                                                            <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold mb-3">
                                                                🏢 Annexes BMS
                                                            </div>
                                                            <h3 className="text-3xl font-bold mb-2">{annex.nom}</h3>
                                                            <p className="text-xl text-white/80 flex items-center">
                                                                <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span>
                                                                {annex.ville}
                                                            </p>
                                                        </div>

                                                        {/* Informations de contact */}
                                                        <div className="space-y-4 mb-6">
                                                            <div className="flex items-start space-x-3">
                                                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                    <span className="text-lg">📍</span>
                                                                </div>
                                                                <div>
                                                                    <div className="font-semibold">Adresse</div>
                                                                    <div className="text-white/90">{annex.adresse}</div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-start space-x-3">
                                                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                    <span className="text-lg">📞</span>
                                                                </div>
                                                                <div>
                                                                    <div className="font-semibold">Téléphone</div>
                                                                    <div className="text-white/90">{annex.telephone}</div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-start space-x-3">
                                                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                    <span className="text-lg">👨‍💼</span>
                                                                </div>
                                                                <div>
                                                                    <div className="font-semibold">Manager</div>
                                                                    <div className="text-white/90">{annex.manager}</div>
                                                                    {annex.email && (
                                                                        <div className="text-white/70 text-sm">{annex.email}</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Horaires */}
                                                        <div className="flex items-center justify-between mb-6">
                                                            <div className="flex items-center space-x-2">
                                                                <span>🕒</span>
                                                                <span className="font-semibold">{annex.heures}</span>
                                                            </div>
                                                            <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                                                annex.urgence_24h
                                                                    ? 'bg-green-500/20 text-green-300'
                                                                    : 'bg-blue-500/20 text-blue-300'
                                                            }`}>
                                                                {annex.urgence_24h ? '✅ Ouvert 24h/24' : '🕒 Horaires standards'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Image de l'annexe */}
                                                <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
                                                    <div className="absolute inset-0 bg-gradient-to-t from-white/60 to-transparent"></div>
                                                    <div className="relative z-10 text-center text-gray-700 p-8">
                                                        <div className="text-6xl mb-4 opacity-80">🏢</div>
                                                        <h4 className="text-2xl font-bold mb-2">{annex.ville}</h4>
                                                        <p className="text-gray-600 opacity-80">Annexe Bata Multi Service</p>
                                                        <div className="mt-4 inline-flex items-center px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-sm text-gray-700">
                                                            <span className={`w-2 h-2 rounded-full mr-2 animate-pulse ${
                                                                annex.urgence_24h ? 'bg-green-500' : 'bg-blue-500'
                                                            }`}></span>
                                                            {annex.urgence_24h ? 'Centre Opérationnel 24h/24' : 'Centre Régional'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Contrôles de navigation - affichés seulement s'il y a plusieurs annexes */}
                            {annexes.length > 1 && (
                                <>
                                    <button
                                        onClick={prevSlide}
                                        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 transition-all duration-300 hover:bg-white hover:scale-110 shadow-2xl group"
                                    >
                                        <span className="text-2xl transform group-hover:-translate-x-1 transition-transform">‹</span>
                                    </button>

                                    <button
                                        onClick={nextSlide}
                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 transition-all duration-300 hover:bg-white hover:scale-110 shadow-2xl group"
                                    >
                                        <span className="text-2xl transform group-hover:translate-x-1 transition-transform">›</span>
                                    </button>

                                    {/* Indicateurs de slide */}
                                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-3">
                                        {annexes.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentSlide(index)}
                                                className={`w-3 h-3 rounded-full transition-all duration-300 shadow-lg ${
                                                    index === currentSlide
                                                        ? 'bg-white scale-125'
                                                        : 'bg-white/50 hover:bg-white/80'
                                                }`}
                                            />
                                        ))}
                                    </div>

                                    {/* Compteur */}
                                    <div className="absolute top-6 right-6 z-20">
                                        <div className="bg-white/90 text-gray-700 text-center backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
                                            <span className="text-xl font-bold">{String(currentSlide + 1).padStart(2, '0')}</span>
                                            <span className="text-gray-500 mx-2">/</span>
                                            <span className="text-lg text-gray-500">{String(annexes.length).padStart(2, '0')}</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Animation CSS */}
            <style>{`
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
            `}</style>
        </section>
    );
}
