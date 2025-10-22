import React, { useState } from 'react';

// Types TypeScript basés sur vos modèles
interface PlanFeatureData {
    id: number;
    text: string;
    included: boolean;
    order: number;
}

interface PricingPlanData {
    id: number;
    nom: string;
    prix: string;
    periode: string;
    description: string;
    color_gradient: string;
    savings?: string;
    features: PlanFeatureData[];
}

interface PricingSectionProps {
    pricingData?: PricingPlanData[];
}

export default function PricingSection({ pricingData }: PricingSectionProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState('');

    if (!pricingData || pricingData.length === 0) {
        return (
            <section id="tarifs" className="py-24 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <p>Chargement des offres tarifaires...</p>
                </div>
            </section>
        );
    }

    return (
        <>
            <section id="tarifs" className="py-24 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
                {/* Éléments décoratifs géométriques subtils */}
                <div className="absolute top-10 left-10 w-4 h-4 bg-blue-400/20 rounded-full animate-pulse"></div>
                <div className="absolute top-20 right-20 w-6 h-6 bg-purple-400/15 rounded-lg rotate-45"></div>
                <div className="absolute bottom-32 left-1/4 w-8 h-8 bg-cyan-400/10 rounded-full"></div>
                <div className="absolute bottom-20 right-32 w-3 h-3 bg-indigo-400/20 rounded-full animate-pulse"></div>

                {/* Lignes décoratives */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 -left-24 w-96 h-96 border border-blue-200/30 rounded-full"></div>
                    <div className="absolute -bottom-32 -right-32 w-80 h-80 border border-purple-200/20 rounded-full"></div>
                </div>

                <div className="container mx-auto px-6 relative z-10">
                    {/* En-tête sophistiqué */}
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center justify-center space-x-3 mb-6">
                            <div className="w-12 h-px bg-gradient-to-r from-transparent to-blue-500"></div>
                            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Tarification</span>
                            <div className="w-12 h-px bg-gradient-to-l from-transparent to-blue-500"></div>
                        </div>

                        <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                            Des Solutions
                            <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                                Adaptées
                            </span>
                        </h2>

                        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                            Choisissez la formule qui correspond parfaitement à vos besoins de sécurité,
                            avec une transparence totale sur nos tarifs.
                        </p>
                    </div>

                    {/* Grille des cartes tarifaires */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                        {pricingData.map((plan) => (
                            <PricingCard
                                key={plan.id}
                                plan={plan}
                                onSelectPlan={(planName) => {
                                    setSelectedPlan(planName);
                                    setIsModalOpen(true);
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Animation CSS pour les éléments décoratifs */}
                <style>{`
                    @keyframes float {
                        0%, 100% { transform: translateY(0px) rotate(0deg); }
                        50% { transform: translateY(-10px) rotate(180deg); }
                    }
                    .animate-float {
                        animation: float 6s ease-in-out infinite;
                    }
                `}</style>
            </section>
        </>
    );
}

function PricingCard({ plan, onSelectPlan }: { plan: PricingPlanData; onSelectPlan: (planName: string) => void }) {
    return (
        <div className="group relative bg-white rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-700 transform hover:-translate-y-2 overflow-hidden">

            {/* En-tête avec dégradé dynamique */}
            <div className={`relative h-4 bg-gradient-to-r ${plan.color_gradient}`}></div>

            {/* Contenu principal */}
            <div className="p-8">
                {/* Titre et économie */}
                <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.nom}</h3>
                    {plan.savings && (
                        <div className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                            Économisez {plan.savings}
                        </div>
                    )}
                </div>

                {/* Prix élégant */}
                <div className="text-center mb-8">
                    <div className="flex items-baseline justify-center space-x-2 mb-1">
                        <span className="text-5xl font-bold text-gray-900">{plan.prix}</span>
                        <span className="text-xl text-gray-600">FCFA</span>
                    </div>
                    <div className="text-gray-500 text-sm">{plan.periode}</div>
                </div>

                {/* Description */}
                <div className="text-center mb-8">
                    <p className="text-gray-600 leading-relaxed">{plan.description}</p>
                </div>

                {/* Séparateur élégant */}
                <div className="flex items-center justify-center mb-8">
                    <div className="w-16 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                    <span className="mx-4 text-sm text-gray-500 font-medium">Inclus dans l'offre</span>
                    <div className="w-16 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                </div>

                {/* Liste des fonctionnalités avec design épuré */}
                <ul className="space-y-4 mb-8">
                    {plan.features && plan.features
                        .sort((a, b) => a.order - b.order)
                        .map((feature, idx) => (
                        <li
                            key={feature.id}
                            className={`flex items-start transition-all duration-300 group-hover:translate-x-1 ${
                                feature.included ? 'text-gray-700' : 'text-gray-400'
                            }`}
                        >
                            <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mr-3 mt-0.5 transition-all duration-300 ${
                                feature.included
                                    ? 'bg-blue-100 text-blue-600 group-hover:bg-blue-500 group-hover:text-white'
                                    : 'bg-gray-100 text-gray-400'
                            }`}>
                                {feature.included ? (
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                ) : (
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                )}
                            </div>
                            <span className={`text-sm leading-relaxed ${feature.included ? '' : 'line-through'}`}>
                                {feature.text}
                            </span>
                        </li>
                    ))}
                </ul>

                {/* CTA élégant */}
                <button
                    onClick={() => onSelectPlan(plan.nom)}
                    className={`w-full bg-gradient-to-r ${plan.color_gradient} hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl`}
                >
                    Choisir cette offre
                </button>
            </div>

            {/* Effets de bordure au survol */}
            <div className={`absolute inset-0 rounded-3xl border-2 border-transparent bg-gradient-to-r ${plan.color_gradient} bg-clip-border opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`}></div>
            <div className="absolute inset-[2px] rounded-3xl bg-white -z-10"></div>
        </div>
    );
}
