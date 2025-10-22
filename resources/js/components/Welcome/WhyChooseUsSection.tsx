export default function WhyChooseUsSection() {
    const features = [
        {
            icon: "🎓",
            title: "Expertise Certifiée",
            description: "Tous nos agents sont formés et certifiés selon les normes internationales"
        },
        {
            icon: "⚡",
            title: "Intervention Rapide",
            description: "Temps d'intervention moyen de 15 minutes dans les zones couvertes"
        },
        {
            icon: "🛡️",
            title: "Technologie Avancée",
            description: "Équipements de dernière génération pour une sécurité optimale"
        },
        {
            icon: "🌟",
            title: "Service Premium",
            description: "Accompagnement personnalisé et service client 24h/24"
        }
    ];

    return (
        <section className="py-24 bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 relative overflow-hidden">
            {/* Éléments décoratifs */}
            <div className="absolute top-0 left-0 w-72 h-72 bg-blue-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-slow"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-float-slower"></div>
            <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-sky-100/40 rounded-full mix-blend-multiply filter blur-2xl opacity-25 animate-pulse-subtle"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête élégant */}
                <div className="text-center mb-20">
                    <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl text-lg font-medium mb-8 shadow-lg hover:shadow-xl transition-all duration-500 transform hover:scale-105 cursor-default group border border-blue-500/30">
                        <div className="w-2 h-2 bg-white rounded-full mr-3 animate-pulse group-hover:animate-none"></div>
                        Notre Excellence
                    </div>

                    <h2 className="text-5xl md:text-6xl font-bold text-slate-800 mb-6 tracking-tight leading-tight">
                        Pourquoi Choisir{' '}
                        <span className="bg-gradient-to-r from-blue-700 via-cyan-600 to-sky-600 bg-clip-text text-transparent">
                            BMS
                        </span>
                        ?
                    </h2>
                    <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-light">
                        Découvrez les atouts qui font de nous le partenaire de confiance
                        pour votre sécurité
                    </p>
                </div>

                {/* Grille de features élégante */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <ElegantFeatureCard key={index} feature={feature} index={index} />
                    ))}
                </div>

                {/* Ligne séparatrice décorative */}
                <div className="mt-16 flex justify-center">
                    <div className="w-32 h-1 bg-gradient-to-r from-blue-400/0 via-blue-400/60 to-blue-400/0 rounded-full"></div>
                </div>
            </div>

            {/* Styles d'animation */}
            <WhyChooseUsStyles />
        </section>
    );
}

function ElegantFeatureCard({ feature, index }: { feature: any; index: number }) {
    return (
        <div className="group relative bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 border border-blue-100/60 overflow-hidden">
            {/* Barre d'accentuation bleue */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>

            {/* Indice discret */}
            <div className="absolute top-6 right-6">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center transform group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-300 shadow-sm border border-blue-100">
                    <span className="text-blue-600 font-semibold text-sm group-hover:text-blue-800">
                        0{index + 1}
                    </span>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="p-8 text-center">
                {/* Icône élégante */}
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-6 transform group-hover:scale-110 group-hover:from-blue-200 group-hover:to-cyan-200 transition-all duration-500 shadow-md border border-blue-200/50">
                    <span className="text-3xl transform group-hover:scale-125 transition-transform duration-500">
                        {feature.icon}
                    </span>
                </div>

                {/* Titre */}
                <h3 className="text-xl font-bold text-slate-800 mb-4 leading-tight group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-700 group-hover:to-cyan-600 group-hover:bg-clip-text transition-all duration-500">
                    {feature.title}
                </h3>

                {/* Description */}
                <p className="text-slate-600 leading-relaxed font-light text-base group-hover:text-slate-700 transition-colors duration-300">
                    {feature.description}
                </p>
            </div>

            {/* Overlay bleu subtil au survol */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/0 via-blue-50/0 to-cyan-50/0 group-hover:from-blue-50/30 group-hover:via-cyan-50/20 group-hover:to-white/40 transition-all duration-500 pointer-events-none"></div>

            {/* Effet de brillance */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/0 to-white/0 group-hover:from-white/10 group-hover:to-transparent transition-all duration-500 pointer-events-none"></div>
        </div>
    );
}

function WhyChooseUsStyles() {
    return (
        <style>{`
            @keyframes float-slow {
                0%, 100% { transform: translateY(0px) scale(1); }
                50% { transform: translateY(-15px) scale(1.02); }
            }
            @keyframes float-slower {
                0%, 100% { transform: translateY(0px) scale(1); }
                50% { transform: translateY(20px) scale(1.01); }
            }
            @keyframes pulse-subtle {
                0%, 100% { opacity: 0.2; transform: scale(1); }
                50% { opacity: 0.25; transform: scale(1.02); }
            }
            .animate-float-slow {
                animation: float-slow 10s ease-in-out infinite;
            }
            .animate-float-slower {
                animation: float-slower 14s ease-in-out infinite;
            }
            .animate-pulse-subtle {
                animation: pulse-subtle 8s ease-in-out infinite;
            }
        `}</style>
    );
}
