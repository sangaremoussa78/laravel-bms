import SectionHeader from '@/components/Welcome/SectionHeader';

// Types TypeScript basés sur vos modèles
interface ServiceData {
    id: number;
    titre: string;
    description: string;
    fonctionalites: string[] | any;
}

interface FooterData {
    telephone: string;
    nom_entreprise: string;
    email: string;
}

interface ServicesSectionProps {
    servicesData?: ServiceData[];
    footerData?: FooterData;
}

export default function ServicesSection({ servicesData, footerData }: ServicesSectionProps) {
    if (!servicesData || servicesData.length === 0) {
        return (
            <section id="services" className="py-24 bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <div className="animate-pulse">
                        <div className="w-32 h-4 bg-blue-200 rounded mx-auto mb-4"></div>
                        <div className="w-48 h-6 bg-blue-200 rounded mx-auto"></div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section id="services" className="py-28 bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 relative overflow-hidden">
            {/* Éléments décoratifs en bleu clair */}
            <div className="absolute top-10 left-10 w-80 h-80 bg-blue-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-slow"></div>
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-float-slower"></div>
            <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-sky-100/40 rounded-full mix-blend-multiply filter blur-2xl opacity-25 animate-pulse-subtle"></div>

            {/* Motifs géométriques bleus */}
            <div className="absolute top-24 right-24 w-8 h-8 border border-blue-300/40 rounded-full animate-spin-slow"></div>
            <div className="absolute bottom-40 left-20 w-6 h-6 bg-blue-400/20 rounded-full animate-ping-slow"></div>
            <div className="absolute top-40 left-1/3 w-3 h-3 bg-cyan-400/40 rounded-full animate-bounce-slow"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête avec harmonie bleue */}
                <div className="text-center mb-24">
                    {/* Badge bleu élégant */}
                    <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl text-lg font-medium mb-8 shadow-lg hover:shadow-xl transition-all duration-500 transform hover:scale-105 cursor-default group border border-blue-500/30">
                        <div className="w-2 h-2 bg-white rounded-full mr-3 animate-pulse group-hover:animate-none"></div>
                        Expertise Certifiée
                    </div>

                    {/* Titre principal */}
                    <h1 className="text-5xl md:text-7xl font-bold text-slate-800 mb-8 tracking-tight leading-tight">
                        Nos{' '}
                        <span className="bg-gradient-to-r from-blue-700 via-cyan-600 to-sky-600 bg-clip-text text-transparent">
                            Services
                        </span>
                    </h1>

                    {/* Description avec accents bleus */}
                    <div className="max-w-4xl mx-auto">
                        <p className="text-xl md:text-2xl text-slate-600 leading-relaxed font-light tracking-wide">
                            Des solutions de sécurité <span className="font-semibold text-blue-700">sur mesure</span> conçues pour protéger
                            votre entreprise avec <span className="font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">excellence et précision</span>
                        </p>
                    </div>
                </div>

                {/* Grille de services avec cartes plus grandes */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-10 mb-24">
                    {servicesData.map((service, index) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            index={index}
                        />
                    ))}
                </div>

                {/* Bannière CTA bleue élégante */}
                <div className="bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 rounded-3xl p-16 text-white text-center shadow-2xl relative overflow-hidden border border-blue-500/30">
                    {/* Éléments décoratifs de fond */}
                    <div className="absolute top-0 left-0 w-full h-full bg-grid-white/[0.05] bg-[size:60px_60px]"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>

                    {/* Contenu principal */}
                    <div className="max-w-5xl mx-auto relative z-10">
                        <h3 className="text-3xl md:text-4xl font-bold mb-6 leading-tight tracking-tight">
                            Votre Sécurité, Notre Engagement
                        </h3>
                        <p className="text-lg md:text-xl text-blue-100 mb-8 leading-relaxed font-light max-w-3xl mx-auto">
                            Rejoignez les <span className="font-semibold text-white">milliers d'entreprises</span> qui nous font confiance
                            pour leur protection depuis plus d'une décennie
                        </p>

                        {/* Boutons d'action */}
                        <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
                            <button className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-3 group">
                                <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <span className="w-2 h-2 bg-white rounded-full"></span>
                                </span>
                                <span>Appel Immédiat</span>
                            </button>

                            {/* Numéro de téléphone dynamique */}
                            <button className="border-2 border-blue-300 text-blue-100 hover:bg-white hover:text-blue-600 px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-3 group">
                                <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform border border-white/30">
                                    <span className="text-xs text-white group-hover:text-blue-600">📱</span>
                                </span>
                                <span>{footerData?.telephone || '74216834'}</span>
                            </button>
                        </div>

                        {/* Informations supplémentaires */}
                        <div className="mt-8 flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-8 text-blue-200 text-sm">
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></div>
                                <span>Disponible 24h/24</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-cyan-300 rounded-full animate-pulse"></div>
                                <span>Réponse immédiate</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-sky-300 rounded-full animate-pulse"></div>
                                <span>Expert dédié</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Styles CSS étendus */}
            <ServicesStyles />
        </section>
    );
}

function ServiceCard({ service, index }: { service: ServiceData; index: number }) {
    const getFeaturesArray = (features: any): string[] => {
        if (Array.isArray(features)) {
            return features;
        }
        if (typeof features === 'string') {
            try {
                const parsed = JSON.parse(features);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return features.split(',').map((item: string) => item.trim());
            }
        }
        return [];
    };

    const features = getFeaturesArray(service.fonctionalites);

    return (
        <div className="group relative bg-white rounded-3xl shadow-xl hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-3 border border-blue-100/60 overflow-hidden min-h-[480px] flex flex-col">
            {/* Barre d'accentuation bleue */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-cyan-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>

            {/* Indice de service avec bleu - plus grand */}
            <div className="absolute top-8 right-8">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center transform group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-300 shadow-lg border border-blue-100">
                    <span className="text-blue-600 font-bold text-lg group-hover:text-blue-800">
                        0{index + 1}
                    </span>
                </div>
            </div>

            {/* Contenu principal - plus d'espace */}
            <div className="p-10 flex-1 flex flex-col">
                {/* Titre du service - plus grand */}
                <h3 className="text-3xl font-bold text-slate-800 mb-6 leading-tight group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-700 group-hover:to-cyan-600 group-hover:bg-clip-text transition-all duration-500">
                    {service.titre}
                </h3>

                {/* Description - texte plus grand */}
                <p className="text-slate-600 mb-8 leading-relaxed text-lg font-light border-l-4 border-blue-200 pl-6 group-hover:border-blue-300 transition-colors duration-300 flex-1">
                    {service.description}
                </p>

                {/* Liste des fonctionnalités - plus spacieuse */}
                {features.length > 0 && (
                    <ul className="space-y-5">
                        {features.map((feature, idx) => (
                            <li
                                key={idx}
                                className="flex items-start text-slate-700 group/feature transform hover:translate-x-2 transition-all duration-300"
                            >
                                <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center mr-4 mt-0.5 flex-shrink-0 group-hover/feature:bg-blue-500 transition-colors duration-300 shadow-md">
                                    <svg className="w-4 h-4 text-blue-600 group-hover/feature:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <span className="text-base font-medium text-slate-800 group-hover/feature:text-slate-900 leading-relaxed">
                                    {feature}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Overlay bleu subtil au survol */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/0 via-blue-50/0 to-cyan-50/0 group-hover:from-blue-50/30 group-hover:via-cyan-50/20 group-hover:to-white/40 transition-all duration-500 pointer-events-none"></div>

            {/* Badge d'action discret en bas */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-200">
                <div className="bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
                    En savoir plus
                </div>
            </div>
        </div>
    );
}

function ServicesStyles() {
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
            @keyframes spin-slow {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            @keyframes ping-slow {
                0% { transform: scale(1); opacity: 1; }
                75%, 100% { transform: scale(2.5); opacity: 0; }
            }
            @keyframes bounce-slow {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-10px); }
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
            .animate-spin-slow {
                animation: spin-slow 25s linear infinite;
            }
            .animate-ping-slow {
                animation: ping-slow 4s cubic-bezier(0, 0, 0.2, 1) infinite;
            }
            .animate-bounce-slow {
                animation: bounce-slow 6s ease-in-out infinite;
            }
            .bg-grid-white\/\[0\.05\] {
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(255 255 255 / 0.05)'%3e%3cpath d='m0 .5h31.5m-31.5 31h31.5M.5 0v31.5m31 0V.5'/%3e%3c/svg%3e");
            }
        `}</style>
    );
}
