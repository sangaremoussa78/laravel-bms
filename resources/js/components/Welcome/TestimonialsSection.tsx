import { useState, useEffect } from "react";

// Types TypeScript basés sur vos modèles
interface ClientData {
    id: number;
    nom: string;
    position: string;
    entreprise: string;
    secteur: string;
    icon: string;
    color: string;
}

interface TestimonialData {
    id: number;
    rating: number;
    text: string;
    resultats: string[];
    duree: string;
    client: ClientData;
}

interface TestimonialsSectionProps {
    testimonialsData?: TestimonialData[];
}

export default function TestimonialsSection({ testimonialsData }: TestimonialsSectionProps) {
    const [currentTestimonial, setCurrentTestimonial] = useState(0);
    const [isAutoPlayingTestimonials, setIsAutoPlayingTestimonials] = useState(true);

    // Utiliser les données dynamiques
    const testimonials = testimonialsData && testimonialsData.length > 0 ? testimonialsData : [];

    const nextTestimonial = () => {
        if (testimonials.length === 0) return;
        setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
        setIsAutoPlayingTestimonials(false);
        setTimeout(() => setIsAutoPlayingTestimonials(true), 20000);
    };

    const prevTestimonial = () => {
        if (testimonials.length === 0) return;
        setCurrentTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
        setIsAutoPlayingTestimonials(false);
        setTimeout(() => setIsAutoPlayingTestimonials(true), 20000);
    };

    // Auto-play
    useEffect(() => {
        let testimonialInterval: NodeJS.Timeout;

        if (isAutoPlayingTestimonials && testimonials.length > 0) {
            testimonialInterval = setInterval(() => {
                setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
            }, 5000);
        }

        return () => {
            if (testimonialInterval) clearInterval(testimonialInterval);
        };
    }, [isAutoPlayingTestimonials, testimonials.length]);

    if (!testimonialsData || testimonials.length === 0) {
        return (
            <section id="temoignages" className="py-20 bg-white relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <p>Chargement des témoignages...</p>
                </div>
            </section>
        );
    }

    // Calculer les statistiques
    const totalClients = testimonials.length;
    const averageRating = testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length;
    const loyalClients = testimonials.filter(t => t.duree?.includes('an') || t.duree?.includes('année')).length;

    return (
        <section id="temoignages" className="py-20 bg-white relative overflow-hidden">
            {/* Éléments décoratifs subtils */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse-slow"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse-slower"></div>
            <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-cyan-50 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-float"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête élégant */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full text-lg font-semibold mb-6 shadow-lg hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105 cursor-pointer">
                        <span className="w-2 h-2 bg-white rounded-full mr-3 animate-ping"></span>
                        ⭐ Ils Nous Font Confiance
                    </div>
                    <h2 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
                        Témoignages{' '}
                        <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                            Clients
                        </span>
                    </h2>
                    <p className="text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        Découvrez pourquoi <span className="font-semibold text-blue-600">nos clients</span> nous font confiance
                        et nous recommandent à leur tour
                    </p>
                </div>

                {/* Statistiques de confiance */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    {[
                        { number: `${averageRating.toFixed(1)}/5`, label: "Satisfaction Clients", icon: "⭐", color: "from-yellow-500 to-amber-500" },
                        { number: `${Math.round((loyalClients / totalClients) * 100)}%`, label: "Clients Fidèles", icon: "💝", color: "from-pink-500 to-rose-500" },
                        { number: `${totalClients}+`, label: "Entreprises Satisfaites", icon: "🏢", color: "from-blue-500 to-cyan-500" },
                        { number: "24h", label: "Support Réactif", icon: "⚡", color: "from-green-500 to-emerald-500" }
                    ].map((stat, index) => (
                        <div
                            key={index}
                            className="bg-gradient-to-br from-white to-gray-50 rounded-3xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100"
                        >
                            <div className={`w-16 h-16 bg-gradient-to-r ${stat.color} rounded-2xl flex items-center justify-center mx-auto mb-4 transform hover:scale-110 transition-transform duration-300 shadow-md`}>
                                <span className="text-2xl text-white">{stat.icon}</span>
                            </div>
                            <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                            <div className="text-blue-600 font-semibold">{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Carousel des témoignages */}
                <div className="relative mb-16">
                    <div className="overflow-hidden rounded-3xl">
                        <div className="flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${currentTestimonial * 100}%)` }}>
                            {testimonials.map((testimonial, index) => (
                                <div key={testimonial.id} className="w-full flex-shrink-0 px-4">
                                    <div className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
                                        <div className="grid grid-cols-1 lg:grid-cols-3 min-h-96">
                                            {/* Photo et informations client */}
                                            <div className={`bg-gradient-to-br ${testimonial.client?.color || 'from-blue-500 to-cyan-500'} p-8 text-white flex flex-col justify-center relative overflow-hidden`}>
                                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                                                <div className="relative z-10 text-center">
                                                    {/* Avatar */}
                                                    <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                                                        <span className="text-3xl">{testimonial.client?.icon || '👤'}</span>
                                                    </div>

                                                    {/* Nom et position */}
                                                    <h3 className="text-2xl font-bold mb-2">{testimonial.client?.nom || 'Client'}</h3>
                                                    <p className="text-white/90 font-semibold mb-1">{testimonial.client?.position || 'Directeur'}</p>
                                                    <p className="text-white/80 text-sm mb-4">{testimonial.client?.entreprise || 'Entreprise'}</p>

                                                    {/* Note */}
                                                    <div className="flex justify-center space-x-1 mb-4">
                                                        {[...Array(testimonial.rating)].map((_, i) => (
                                                            <span key={i} className="text-yellow-300 text-xl">⭐</span>
                                                        ))}
                                                    </div>

                                                    {/* Durée */}
                                                    <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 inline-block">
                                                        <span className="text-sm font-semibold">{testimonial.duree || 'Client fidèle'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Témoignage texte */}
                                            <div className="lg:col-span-2 p-8 flex flex-col justify-center">
                                                <div className="mb-6">
                                                    <div className="text-6xl text-blue-500 mb-4 opacity-40">"</div>
                                                    <p className="text-lg text-gray-700 leading-relaxed mb-6 italic font-light">
                                                        {testimonial.text}
                                                    </p>
                                                    <div className="text-6xl text-blue-500 text-right opacity-40">"</div>
                                                </div>

                                                {/* Résultats concrets */}
                                                {testimonial.resultats && testimonial.resultats.length > 0 && (
                                                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
                                                        <h4 className="text-blue-600 font-semibold mb-4 flex items-center">
                                                            <span className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></span>
                                                            Résultats Mesurables
                                                        </h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                            {testimonial.resultats.map((result, idx) => (
                                                                <div key={idx} className="text-center group">
                                                                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-2 transform group-hover:scale-110 transition-transform duration-300">
                                                                        <span className="text-blue-600 text-lg font-bold">✓</span>
                                                                    </div>
                                                                    <div className="text-gray-800 font-semibold text-sm">{result}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Contrôles de navigation - affichés seulement s'il y a plusieurs témoignages */}
                    {testimonials.length > 1 && (
                        <>
                            <button
                                onClick={prevTestimonial}
                                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 w-14 h-14 bg-white shadow-2xl hover:shadow-3xl rounded-full flex items-center justify-center text-gray-700 transition-all duration-300 group hover:scale-110 border border-gray-200"
                            >
                                <span className="text-2xl transform group-hover:-translate-x-1 transition-transform">‹</span>
                            </button>

                            <button
                                onClick={nextTestimonial}
                                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 w-14 h-14 bg-white shadow-2xl hover:shadow-3xl rounded-full flex items-center justify-center text-gray-700 transition-all duration-300 group hover:scale-110 border border-gray-200"
                            >
                                <span className="text-2xl transform group-hover:translate-x-1 transition-transform">›</span>
                            </button>

                            {/* Indicateurs de slide */}
                            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-3">
                                {testimonials.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentTestimonial(index)}
                                        className={`w-3 h-3 rounded-full transition-all duration-300 shadow-lg ${
                                            index === currentTestimonial
                                                ? 'bg-blue-500 scale-125 shadow-blue-500/50'
                                                : 'bg-gray-400 hover:bg-gray-600'
                                        }`}
                                    />
                                ))}
                            </div>

                            {/* Compteur */}
                            <div className="absolute top-6 right-6 z-20">
                                <div className="bg-white text-gray-700 text-center rounded-xl px-4 py-2 shadow-2xl border border-gray-200">
                                    <span className="text-xl font-bold text-blue-600">{String(currentTestimonial + 1).padStart(2, '0')}</span>
                                    <span className="text-gray-500 mx-2">/</span>
                                    <span className="text-lg text-gray-500">{String(testimonials.length).padStart(2, '0')}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>


                {/* CTA final */}
                <div className="text-center">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-8 inline-block shadow-xl border border-gray-200">
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">🚀 Rejoignez Nos Clients Satisfaits</h3>
                        <p className="text-gray-600 mb-6 max-w-2xl text-lg">
                            Comme eux, bénéficiez d'une sécurité d'exception et d'un service irréprochable
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25 flex items-center space-x-3">
                                <span className="text-xl">📞</span>
                                <span>Devis Personnalisé</span>
                            </button>
                            <button className="bg-white hover:bg-gray-50 text-gray-800 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg border border-gray-300 hover:border-blue-500 flex items-center space-x-3">
                                <span className="text-xl">💬</span>
                                <span>74216834</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Animation CSS */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(180deg); }
                }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.05); }
                }
                @keyframes pulse-slower {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 0.4; transform: scale(1.03); }
                }
                .animate-float {
                    animation: float 8s ease-in-out infinite;
                }
                .animate-pulse-slow {
                    animation: pulse-slow 6s ease-in-out infinite;
                }
                .animate-pulse-slower {
                    animation: pulse-slower 8s ease-in-out infinite;
                }
            `}</style>
        </section>
    );
}
