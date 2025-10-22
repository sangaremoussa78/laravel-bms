import React, { useState, useEffect, useRef } from 'react';
import SectionHeader from '@/components/Welcome/SectionHeader';

// Types TypeScript basés sur vos modèles
interface AboutData {
    id: number;
    titre: string;
    description: string;
}

interface HistoireData {
    id: number;
    titre: string;
    soustitre: string;
    content_part1: string;
    content_part2: string;
    show_timeline: boolean;
}

interface MissionData {
    id: number;
    titre: string;
    description: string;
    description2: string;
    features: string[];
}

interface GalleryData {
    id: number;
    titre: string;
    soustitre: string;
    description: string;
    commitments: string[];
    image: string;
}

interface AboutSectionProps {
    aboutData?: {
        about?: AboutData;
        histoire?: HistoireData;
        mission?: MissionData;
        galleries?: GalleryData[];
    };
}

export default function AboutSection({ aboutData }: AboutSectionProps) {
    if (!aboutData) {
        return (
            <section id="a-propos" className="py-20 bg-blue-50">
                <div className="container mx-auto px-6 text-center">
                    <p className="text-blue-600 text-lg">Chargement des informations...</p>
                </div>
            </section>
        );
    }

    const { about, histoire, mission, galleries } = aboutData;

    return (
        <section id="a-propos" className="py-20 bg-gradient-to-br from-blue-50 via-blue-100/30 to-blue-50/80 relative overflow-hidden">
            {/* Éléments décoratifs sophistiqués en bleu */}
            <div className="absolute top-10 left-10 w-96 h-96 bg-blue-300/40 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float-slow"></div>
            <div className="absolute top-32 right-16 w-80 h-80 bg-blue-400/30 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-float-medium"></div>
            <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-blue-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float-slow animation-delay-4000"></div>

            <div className="container mx-auto px-6 relative z-10">
                {about && (
                    <SectionHeader
                        title={about.titre}
                        description={about.description}
                    />
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
                    {/* Partie gauche : Contenu principal */}
                    <div className="space-y-10">
                        {histoire && <HistorySection histoire={histoire} />}
                        {mission && <MissionSection mission={mission} />}
                    </div>

                    {/* Partie droite : Galerie élégante avec pagination */}
                    <div className="relative">
                        {galleries && galleries.length > 0 && (
                            <ElegantGallery galleries={galleries} />
                        )}
                    </div>
                </div>
            </div>

            <AboutStyles />
        </section>
    );
}

function HistorySection({ histoire }: { histoire: HistoireData }) {
    return (
        <div className="relative group">
            {/* Timeline verticale élégante */}
            {histoire.show_timeline && (
                <div className="absolute left-10 top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-500 via-blue-400 to-blue-300 hidden lg:block transform group-hover:scale-y-110 transition-transform duration-500" />
            )}

            {/* Carte principale raffinée */}
            <div className="transition-all duration-500 transform hover:-translate-y-1 overflow-hidden group/card">
                {/* En-tête avec dégradé bleu */}
                <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 p-8 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent" />
                    <div className="relative z-10 flex items-center space-x-4">
                        <div className="flex-1">
                            <h3 className="text-3xl font-bold text-white mb-3 tracking-tight">
                                {histoire.titre}
                            </h3>
                            <p className="text-blue-100/90 text-lg font-light">
                                {histoire.soustitre}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Contenu élégant */}
                <div className="p-8 bg-blue-50/50 backdrop-blur-sm">
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-white to-blue-100/50 rounded-3xl p-8 border border-blue-100/60 shadow-sm hover:shadow-md transition-shadow duration-300">
                            <p className="text-slate-800 text-lg leading-relaxed mb-6 font-light tracking-wide">
                                {histoire.content_part1}
                            </p>
                            <p className="text-slate-700 leading-relaxed font-light tracking-wide">
                                {histoire.content_part2}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MissionSection({ mission }: { mission: MissionData }) {
    return (
        <div className="bg-gradient-to-br from-blue-100/80 to-blue-200/60 transition-all duration-500 transform hover:-translate-y-1 overflow-hidden group/card rounded-3xl border border-blue-200/50 shadow-sm hover:shadow-lg">
            <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Section texte raffinée */}
                <div className="p-8">
                    <div className="flex items-center space-x-4 mb-8">
                        <div className="flex-1">
                            <h3 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
                                {mission.titre}
                            </h3>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <p className="text-slate-800 text-lg leading-relaxed font-light tracking-wide">
                            {mission.description2}
                        </p>

                        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-blue-100/40 shadow-sm">
                            <p className="text-slate-700 italic text-center text-lg font-light tracking-wide">
                                "Notre engagement : votre tranquillité d'esprit grâce à l'excellence opérationnelle et l'innovation constante"
                            </p>
                        </div>
                    </div>
                </div>

                {/* Section visuelle élégante */}
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-8 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                    <div className="relative z-10 text-center text-white">
                        <h4 className="text-2xl font-bold mb-6 tracking-tight">
                            Engagement Total
                        </h4>
                        <div className="space-y-4">
                            {mission.features?.map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-center space-x-3 group/feature"
                                >
                                    <span className="w-2 h-2 bg-white rounded-full animate-pulse group-hover/feature:scale-150 transition-transform duration-300" />
                                    <span className="text-blue-100/90 font-light tracking-wide">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ElegantGallery({ galleries }: { galleries: GalleryData[] }) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 4; // Fixé à 4 éléments par page

    const totalPages = Math.ceil(galleries.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentGalleries = galleries.slice(startIndex, startIndex + itemsPerPage);

    const handlePrevious = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1));
    };

    const handleNext = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
    };

    return (
        <div className="space-y-8">
            {/* Grille de galleries avec 4 éléments */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {currentGalleries.map((gallery) => (
                    <ElegantGalleryCard key={gallery.id} gallery={gallery} />
                ))}
            </div>

            {/* Pagination sophistiquée */}
            {totalPages > 1 && (
                <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-blue-100/40 shadow-sm">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={handlePrevious}
                            disabled={currentPage === 1}
                            className="flex items-center space-x-3 px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl transition-all duration-300 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-300 disabled:to-blue-400 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100 shadow-sm hover:shadow-md"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            <span className="text-sm font-medium">Précédent</span>
                        </button>

                        <div className="flex flex-col items-center space-y-3">
                            <span className="text-sm text-blue-600 font-medium">
                                Page <span className="font-bold text-blue-800">{currentPage}</span> sur {totalPages}
                            </span>
                            <div className="flex space-x-2">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                            currentPage === i + 1
                                                ? 'bg-gradient-to-r from-blue-600 to-blue-700 scale-125'
                                                : 'bg-blue-300 hover:bg-blue-400'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleNext}
                            disabled={currentPage === totalPages}
                            className="flex items-center space-x-3 px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl transition-all duration-300 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-300 disabled:to-blue-400 disabled:cursor-not-allowed transform hover:scale-105 disabled:scale-100 shadow-sm hover:shadow-md"
                        >
                            <span className="text-sm font-medium">Suivant</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function ElegantGalleryCard({ gallery }: { gallery: GalleryData }) {
    return (
        <div className="group relative bg-white rounded-3xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden cursor-pointer shadow-sm hover:shadow-2xl border border-blue-100/60">
            {/* Section image sophistiquée */}
            <div className="relative h-52 overflow-hidden">
                <img
                    src={gallery.image}
                    alt={gallery.titre}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/70 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">
                        {gallery.titre}
                    </h3>
                    <p className="text-blue-200/90 text-sm font-light">
                        {gallery.soustitre}
                    </p>
                </div>
            </div>

            {/* Section contenu raffinée */}
            <div className="p-6 bg-gradient-to-b from-white to-blue-50/50">
                <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-blue-500 uppercase tracking-wider">
                        Points Forts
                    </h4>

                    <ul className="space-y-3">
                        {gallery.commitments?.map((commitment: string, idx: number) => (
                            <li
                                key={idx}
                                className="flex items-center text-slate-700 text-sm group/feature font-light tracking-wide"
                            >
                                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-3 transform group-hover/feature:scale-150 transition-transform duration-300" />
                                <span>{commitment}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

function AboutStyles() {
    return (
        <style>{`
            @keyframes float-slow {
                0%, 100% { transform: translateY(0px) scale(1); }
                50% { transform: translateY(-20px) scale(1.05); }
            }
            @keyframes float-medium {
                0%, 100% { transform: translateX(0px) translateY(0px) scale(1); }
                33% { transform: translateX(10px) translateY(-15px) scale(1.03); }
                66% { transform: translateX(-5px) translateY(10px) scale(0.98); }
            }
            .animate-float-slow {
                animation: float-slow 8s ease-in-out infinite;
            }
            .animate-float-medium {
                animation: float-medium 6s ease-in-out infinite;
            }
            .animation-delay-4000 {
                animation-delay: 4s;
            }
        `}</style>
    );
}
