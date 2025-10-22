import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
// Types TypeScript basés sur vos modèles
interface ChefEquipeData {
    id: number;
    image: string;
    nom_complet: string;
    specialite: string;
    telephone: string;
    nbr_annee: number;
    competences: string[];
    salaire: number;
    statut: string;
    site?: SiteData;
    contrats?: ContratData[];
}

interface SiteData {
    id: number;
    nom: string;
    client?: ClientData;
}

interface ClientData {
    id: number;
    nom: string;
    entreprise: string;
    titre: string;
}

interface ContratData {
    id: number;
    numero_contrat: string;
    montant_total: number;
    date_debut: string;
    date_fin: string;
    statut: string;
    site?: SiteData;
}

interface ProcessStepData {
    id: number;
    titre: string;
    description: string;
    duration: string;
    color_gradient: string;
}

interface AgentsSectionProps {
    agentsData?: {
        chefsEquipe?: ChefEquipeData[];
        sites?: SiteData[];
        contrats?: ContratData[];
        processSteps?: ProcessStepData[];
    };
}

export default function AgentsSection({ agentsData }: AgentsSectionProps) {
    const [currentAgent, setCurrentAgent] = useState(0);
    const [isAutoPlayingAgents, setIsAutoPlayingAgents] = useState(true);
    const [chefsData, setChefsData] = useState<ChefEquipeData[]>([]);
    const [processSteps, setProcessSteps] = useState<ProcessStepData[]>([]);

    useEffect(() => {
        if (agentsData?.chefsEquipe) {
            setChefsData(agentsData.chefsEquipe);
        }
        if (agentsData?.processSteps) {
            setProcessSteps(agentsData.processSteps);
        }
    }, [agentsData]);

    useEffect(() => {
        let agentInterval:any;

        if (isAutoPlayingAgents && chefsData.length > 0) {
            agentInterval = setInterval(() => {
                setCurrentAgent((prev) => (prev + 1) % chefsData.length);
            }, 6000);
        }

        return () => {
            if (agentInterval) clearInterval(agentInterval);
        };
    }, [isAutoPlayingAgents, chefsData.length]);

    const nextAgent = () => {
        setCurrentAgent((prev) => (prev + 1) % chefsData.length);
        setIsAutoPlayingAgents(false);
        setTimeout(() => setIsAutoPlayingAgents(true), 20000);
    };

    const prevAgent = () => {
        setCurrentAgent((prev) => (prev === 0 ? chefsData.length - 1 : prev - 1));
        setIsAutoPlayingAgents(false);
        setTimeout(() => setIsAutoPlayingAgents(true), 20000);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Actif': return 'bg-green-500 text-white';
            case 'En mission': return 'bg-orange-500 text-white';
            case 'Disponible': return 'bg-blue-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };

    const getSpecialtyIcon = (specialty: string) => {
        const specialties: { [key: string]: string } = {
            'Supervision d\'Équipe': '👑',
            'Gestion de Site': '🏢',
            'Sécurité Rapprochée': '🛡️',
            'Coordination': '🎯',
            'Gestion de Crise': '🚨',
            'Formation d\'Agents': '🎓'
        };
        return specialties[specialty] || '⭐';
    };

    // Fonction helper pour convertir les compétences en tableau
    const getCompetencesArray = (competences: any): string[] => {
        if (Array.isArray(competences)) {
            return competences;
        }
        if (typeof competences === 'string') {
            try {
                const parsed = JSON.parse(competences);
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                // Si ce n'est pas du JSON valide, traiter comme une chaîne simple
                return competences.split(',').map((item: string) => item.trim());
            }
        }
        return [];
    };

    if (!agentsData || !chefsData || chefsData.length === 0) {
        return (
            <section id="agents" className="py-20 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <div className="animate-pulse">
                        <div className="h-8 bg-blue-200 rounded w-1/4 mx-auto mb-4"></div>
                        <div className="h-4 bg-blue-200 rounded w-1/2 mx-auto"></div>
                    </div>
                </div>
            </section>
        );
    }

    // Calculer les statistiques globales
    const totalChefs = chefsData.length;
    const totalSites = agentsData.sites?.length || 0;
    const totalContrats = agentsData.contrats?.length || 0;
  //  const totalMontantContrats = agentsData.contrats?.reduce((sum, contrat) => sum + parseFloat(contrat.montant_total), 0) || 0;

    return (
        <section id="agents" className="py-20 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
            {/* Éléments décoratifs sophistiqués */}
            <div className="absolute top-10 left-10 w-96 h-96 bg-blue-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-slow"></div>
            <div className="absolute top-32 right-16 w-80 h-80 bg-purple-200/30 rounded-full mix-blend-multiply filter blur-3xl opacity-25 animate-float-medium"></div>
            <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-cyan-200/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float-slow animation-delay-4000"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête professionnel élégant */}
                <div className="text-center mb-20">
                    <div className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600/10 to-cyan-600/10 backdrop-blur-sm border border-blue-200/50 text-blue-700 rounded-2xl text-lg font-semibold mb-8 shadow-lg hover:shadow-xl transition-all duration-500 transform hover:scale-105 cursor-pointer">
                        <span className="w-3 h-3 bg-blue-500 rounded-full mr-3 animate-pulse shadow-lg shadow-blue-500/50"></span>
                        <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent font-bold">
                            ÉQUIPE D'EXCELLENCE BMS
                        </span>
                    </div>


                    <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed font-light">
                        Des <span className="font-semibold text-blue-600">experts certifiés</span> qui dirigent nos équipes
                        avec <span className="font-semibold text-purple-600">excellence et professionnalisme</span>
                    </p>

                    {/* Statistiques globales élégantes */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 max-w-5xl mx-auto">
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 transform hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-xl border border-blue-100/50 group">
                            <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transition-transform duration-300">
                                {totalChefs}+
                            </div>
                            <div className="text-slate-700 font-semibold text-lg">Chefs d'Équipe</div>
                            <div className="text-slate-500 text-sm mt-2">Professionnels certifiés</div>
                        </div>

                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 transform hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-xl border border-purple-100/50 group">
                            <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transition-transform duration-300">
                                {totalSites}
                            </div>
                            <div className="text-slate-700 font-semibold text-lg">Sites Sécurisés</div>
                            <div className="text-slate-500 text-sm mt-2">Infrastructures protégées</div>
                        </div>

                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 transform hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-xl border border-cyan-100/50 group">
                            <div className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transition-transform duration-300">
                                {totalContrats}
                            </div>
                            <div className="text-slate-700 font-semibold text-lg">Contrats Actifs</div>
                            <div className="text-slate-500 text-sm mt-2">Partenariats durables</div>
                        </div>

                      {/*}  <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 transform hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-xl border border-green-100/50 group">
                            <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transition-transform duration-300">
                                {totalMontantContrats.toLocaleString('fr-FR')} FCFA
                            </div>
                            <div className="text-slate-700 font-semibold text-lg">Volume d'Affaires</div>
                            <div className="text-slate-500 text-sm mt-2">Confiance client</div>
                        </div>*/}
                    </div>
                </div>

                {/* Carousel des Chefs d'Équipe Élégant */}
                <div className="relative mb-20">
                    {/* Conteneur du carousel */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-white/80 to-blue-50/30 backdrop-blur-sm rounded-3xl border border-white/60 shadow-2xl">
                        <div
                            className="flex transition-transform duration-700 ease-in-out"
                            style={{ transform: `translateX(-${currentAgent * 100}%)` }}
                        >
                            {chefsData.map((chef, index) => (
                                <div key={chef.id} className="w-full flex-shrink-0">
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-center p-12 min-h-[600px]">
                                        {/* Photo et informations principales */}
                                        <div className="relative">
                                            <div className="text-center xl:text-left">
                                                {/* Photo de profil élégante */}
                                                <div className="relative inline-block mb-8">
                                                    <div className="relative w-64 h-64 bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto shadow-2xl group">
                                                        {chef.image ? (
                                                            <img
                                                                src={chef.image}
                                                                alt={chef.nom_complet}
                                                                className="w-full h-full object-cover rounded-full transform group-hover:scale-105 transition-transform duration-500"
                                                            />
                                                        ) : (
                                                            <span className="text-6xl text-white transform group-hover:scale-110 transition-transform duration-500">
                                                                {getSpecialtyIcon(chef.specialite)}
                                                            </span>
                                                        )}
                                                        {/* Badge d'expérience */}
                                                        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-2xl shadow-lg">
                                                            <div className="text-2xl font-bold">{chef.nbr_annee}+</div>
                                                            <div className="text-xs font-semibold">ANS EXP.</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Nom et spécialité */}
                                                <h3 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
                                                    {chef.nom_complet}
                                                </h3>
                                                <p className="text-xl text-blue-600 font-semibold mb-6 bg-blue-50 inline-block px-6 py-3 rounded-2xl">
                                                    {chef.specialite}
                                                </p>

                                                {/* Informations de contact élégantes */}
                                                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mb-6 shadow-lg border border-blue-100/50">
                                                    <div className="flex items-center justify-center space-x-4">
                                                        <span className="text-2xl">📞</span>
                                                        <div>
                                                            <div className="text-lg font-semibold text-slate-800">{chef.telephone}</div>
                                                            <div className="text-blue-500 text-sm font-medium">Contact Direct</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Détails et informations du site */}
                                        <div className="space-y-8">
                                            {/* Site et client */}
                                            {chef.site && (
                                                <div className="bg-gradient-to-br from-white to-blue-50/50 rounded-2xl p-8 shadow-lg border border-blue-100/50">
                                                    <h4 className="text-blue-700 font-bold mb-4 text-lg flex items-center">
                                                        <span className="text-2xl mr-3">🏢</span>
                                                        Site Assigné
                                                    </h4>
                                                    <p className="text-2xl font-bold text-slate-900 mb-3">{chef.site.nom}</p>
                                                    {chef.site.client && (
                                                        <div className="flex items-center text-purple-600 bg-purple-50/50 px-4 py-3 rounded-xl">
                                                            <span className="text-xl mr-3">👤</span>
                                                            <span className="font-semibold text-lg">
                                                                {chef.site.client.entreprise || `${chef.site.client.titre} ${chef.site.client.nom}`}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Contrat */}
                                            {chef.contrats && chef.contrats.length > 0 && (
                                                <div className="bg-gradient-to-br from-white to-green-50/50 rounded-2xl p-8 shadow-lg border border-green-100/50">
                                                    <h4 className="text-green-700 font-bold mb-4 text-lg flex items-center">
                                                        <span className="text-2xl mr-3">💰</span>
                                                        Contrat Actif
                                                    </h4>
                                                    <div className="text-3xl font-bold text-green-600 mb-2">
                                                        {chef.contrats[0].montant_total?.toLocaleString('fr-FR')} FCFA
                                                    </div>
                                                    <div className="text-slate-600 font-medium">N° {chef.contrats[0].numero_contrat}</div>
                                                </div>
                                            )}

                                            {/* Compétences élégantes */}
                                            <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-8 shadow-lg border border-slate-100/50">
                                                <h4 className="text-slate-700 font-bold mb-6 text-lg flex items-center">
                                                    <span className="text-2xl mr-3">🎯</span>
                                                    Expertises Principales
                                                </h4>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    {getCompetencesArray(chef.competences).slice(0, 6).map((skill, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="bg-blue-50/70 text-blue-700 px-4 py-3 rounded-xl text-sm font-semibold flex items-center group hover:bg-blue-100 transition-all duration-300 transform hover:scale-105"
                                                        >
                                                            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3 group-hover:scale-150 transition-transform duration-300"></span>
                                                            {skill}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Contrôles de navigation élégants */}
                    <button
                        onClick={prevAgent}
                        className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20 w-14 h-14 bg-white/90 backdrop-blur-sm hover:bg-white rounded-2xl flex items-center justify-center text-slate-700 transition-all duration-500 group shadow-2xl border border-slate-100/50 hover:scale-110"
                    >
                        <span className="text-2xl transform group-hover:-translate-x-1 transition-transform">‹</span>
                    </button>

                    <button
                        onClick={nextAgent}
                        className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20 w-14 h-14 bg-white/90 backdrop-blur-sm hover:bg-white rounded-2xl flex items-center justify-center text-slate-700 transition-all duration-500 group shadow-2xl border border-slate-100/50 hover:scale-110"
                    >
                        <span className="text-2xl transform group-hover:translate-x-1 transition-transform">›</span>
                    </button>

                    {/* Indicateurs de slide sophistiqués */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-3">
                        {chefsData.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    setCurrentAgent(index);
                                    setIsAutoPlayingAgents(false);
                                    setTimeout(() => setIsAutoPlayingAgents(true), 20000);
                                }}
                                className={`w-3 h-3 rounded-full transition-all duration-500 transform hover:scale-150 ${
                                    index === currentAgent
                                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 scale-125 shadow-lg shadow-blue-600/50'
                                        : 'bg-slate-300 hover:bg-slate-400'
                                }`}
                            />
                        ))}
                    </div>

                    {/* Compteur élégant */}
                    <div className="absolute top-8 right-8 z-20">
                        <div className="bg-white/90 backdrop-blur-sm text-slate-700 text-center rounded-2xl px-5 py-3 shadow-xl border border-slate-100/50">
                            <span className="text-2xl font-bold text-slate-900">{String(currentAgent + 1).padStart(2, '0')}</span>
                            <span className="text-slate-500 mx-2">/</span>
                            <span className="text-lg text-slate-500">{String(chefsData.length).padStart(2, '0')}</span>
                        </div>
                    </div>
                </div>

                {/* Section Processus de Recrutement - ÉLÉGANTE */}
                {processSteps.length > 0 && (
                    <div className="bg-gradient-to-br from-white/80 to-blue-50/30 backdrop-blur-sm rounded-3xl p-12 mb-20 shadow-2xl border border-white/60">
                        <div className="text-center mb-16">
                            <h3 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-6 tracking-tight">
                                Processus d'Excellence
                            </h3>
                            <p className="text-slate-600 text-lg max-w-2xl mx-auto font-light leading-relaxed">
                                Une sélection rigoureuse pour garantir l'excellence opérationnelle de nos équipes
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {processSteps.map((step, index) => (
                                <div
                                    key={step.id}
                                    className="relative group"
                                >
                                    {/* Ligne de connexion entre les étapes */}
                                    {index < processSteps.length - 1 && (
                                        <div className="hidden lg:block absolute top-12 -right-4 w-4 h-0.5 bg-gradient-to-r from-blue-200 to-cyan-200 group-hover:from-blue-300 group-hover:to-cyan-300 transition-all duration-500 z-0" />
                                    )}

                                    {/* Carte d'étape élégante */}
                                    <div className="relative bg-white rounded-2xl p-8 shadow-lg border border-slate-100/50 group-hover:shadow-2xl group-hover:border-blue-200/50 transform group-hover:-translate-y-2 transition-all duration-500 h-full flex flex-col">
                                        {/* Numéro d'étape sophistiqué */}
                                        <div className={`absolute -top-4 left-6 w-12 h-12 rounded-2xl bg-gradient-to-r ${step.color_gradient} text-white flex items-center justify-center text-lg font-bold shadow-lg z-10 transform group-hover:scale-110 transition-transform duration-300`}>
                                            {index + 1}
                                        </div>

                                        <div className="flex-grow">
                                            <h4 className="text-xl font-bold text-slate-900 mb-4 leading-tight pt-2">
                                                {step.titre}
                                            </h4>

                                            <p className="text-slate-600 mb-6 leading-relaxed font-light">
                                                {step.description}
                                            </p>
                                        </div>

                                        <div className={`bg-gradient-to-r ${step.color_gradient} text-white px-5 py-3 rounded-xl text-sm font-semibold text-center shadow-md transform group-hover:scale-105 transition-transform duration-300`}>
                                            {step.duration}
                                        </div>

                                        {/* Effet de brillance au survol */}
                                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CTA Recrutement Professionnel Élégant */}
                <div className="text-center">
                    <div className="bg-gradient-to-br from-white/80 to-cyan-50/30 backdrop-blur-sm rounded-3xl p-16 inline-block max-w-5xl shadow-2xl border border-white/60">
                        <h3 className="text-4xl font-bold text-slate-900 mb-8 tracking-tight">
                            Rejoignez l'Excellence BMS
                        </h3>
                        <p className="text-slate-600 mb-10 text-xl leading-relaxed max-w-3xl mx-auto font-light">
                            Vous possédez le profil d'un <span className="font-semibold text-blue-600">leader en sécurité</span> ?
                            Intégrez notre réseau d'experts et participez à des missions d'envergure.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                            <Link href="/recrutement" className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-12 py-6 rounded-2xl font-bold text-lg transition-all duration-500 transform hover:scale-105 shadow-2xl hover:shadow-3xl flex items-center space-x-4 group">
                                <span className="text-2xl group-hover:scale-110 transition-transform duration-300">📝</span>
                                <span>Postuler Maintenant</span>
                                <span className="text-xl group-hover:translate-x-1 transition-transform duration-300">→</span>
                            </Link>
                             <Link href="/recrutement" className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-12 py-6 rounded-2xl font-bold text-lg transition-all duration-500 transform hover:scale-105 flex items-center space-x-4 group backdrop-blur-sm">
                                <span className="text-2xl group-hover:scale-110 transition-transform duration-300">👥</span>
                                <span>Découvrir les Postes</span>
                            </Link>
                        </div>
                        <div className="mt-8 text-blue-600 text-lg font-semibold bg-blue-50/50 px-6 py-4 rounded-2xl inline-block">
                            ⚡ 15 postes de chefs d'équipe à pourvoir
                        </div>
                    </div>
                </div>
            </div>

            {/* Animation CSS sophistiquée */}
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
        </section>
    );
}
