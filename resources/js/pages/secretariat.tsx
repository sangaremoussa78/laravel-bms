// pages/Secretariat.tsx
import { Head, usePage } from '@inertiajs/react';

// Import des composants
import Header from '@/components/Welcome/Header';
import Footer from '@/components/Welcome/Footer';

// Définition des types pour les modèles
interface SecretariatMembre {
    id: number;
    nom: string;
    prenom: string;
    titre: string;
    image: string | null;
    fonctions: string[];
    competences: string[];
    email: string;
    telephone: string;
    couleur_gradient: string;
    couleur_badge: string;
    horaires: string;
    localisation: string;
    ordre_affichage: number;
    est_actif: boolean;
}

interface SecretariatService {
    id: number;
    titre: string;
    description: string;
    details: string[];
    ordre_affichage: number;
    est_actif: boolean;
}

interface SecretariatInformation {
    id: number;
    horaires: {
        lundi_vendredi?: string;
        samedi?: string;
        dimanche?: string;
    };
    adresse: string;
    localisation_bureau: string;
    informations_complementaires: string;
    email_contact: string;
    telephone_contact: string;
}

interface SecretariatPageProps {
    secretariatMembres?: SecretariatMembre[];
    secretariatServices?: SecretariatService[];
    secretariatInformations?: SecretariatInformation;
    footerData: any;
    [key: string]: unknown;
}

export default function Secretariat() {
    const {
        secretariatMembres = [],
        secretariatServices = [],
        secretariatInformations = {
            horaires: {},
            adresse: '',
            localisation_bureau: '',
            informations_complementaires: '',
            email_contact: '',
            telephone_contact: ''
        }
    } = usePage<SecretariatPageProps>().props;

    // Fonction pour générer les couleurs et badges en fonction de l'ordre
    const getMemberStyles = (index: number) => {
        const styles = [
            {
                couleur: "from-pink-500 to-pink-700",
                badge: "bg-pink-50 text-pink-700 border-pink-200"
            },
            {
                couleur: "from-purple-500 to-purple-700",
                badge: "bg-purple-50 text-purple-700 border-purple-200"
            },
            {
                couleur: "from-blue-500 to-blue-700",
                badge: "bg-blue-50 text-blue-700 border-blue-200"
            },
            {
                couleur: "from-emerald-500 to-emerald-700",
                badge: "bg-emerald-50 text-emerald-700 border-emerald-200"
            },
            {
                couleur: "from-amber-500 to-amber-700",
                badge: "bg-amber-50 text-amber-700 border-amber-200"
            }
        ];

        return styles[index % styles.length];
    };

    // Fonction pour obtenir les initiales d'un membre
    const getInitials = (prenom: string, nom: string) => {
        return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
    };

    // Fonction pour obtenir l'icône en fonction du titre du service
    const getServiceIcon = (titre: string) => {
        const iconMap: { [key: string]: string } = {
            'Accueil': '👋',
            'Gestion des Dossiers': '📁',
            'Standard Téléphonique': '📞',
            'Gestion des Rendez-vous': '📅',
            'Courrier': '📧',
            'Archivage': '🗄️',
            'Support Administratif': '💼'
        };

        return iconMap[titre] || '⭐';
    };

    return (
        <>
            <Head title="Bata Multi Service - Secrétariat">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                <Header />

                {/* Section Équipe du Secrétariat - Style Direction */}
                <section className="relative py-20 bg-gradient-to-br from-slate-50 via-white to-pink-50/30 mt-30">
                    <div className="relative z-10 container mx-auto px-6">
                        <div className="text-center mb-20">
                            <div className="inline-flex items-center px-4 py-2 rounded-full bg-pink-50 border border-pink-200 text-pink-700 text-sm font-medium mb-6">
                                👋 Accueil & Support Administratif
                            </div>
                            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                                Notre <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">Équipe</span> du Secrétariat
                            </h2>
                            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                                Des professionnels dévoués à votre service, garantissant un accueil chaleureux
                                et un support administratif de qualité.
                            </p>
                        </div>

                        {secretariatMembres.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="text-gray-500 text-lg">
                                    Aucun membre du secrétariat n'est actuellement disponible.
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                                {secretariatMembres.map((membre, index) => {
                                    const styles = getMemberStyles(index);
                                    const initials = getInitials(membre.prenom, membre.nom);

                                    return (
                                        <div key={membre.id} className="group perspective-1000">
                                            {/* Carte de profil premium */}
                                            <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all duration-700 group-hover:scale-105 group-hover:shadow-3xl h-full flex flex-col">
                                                {/* Section Image en tête de carte */}
                                                <div className="relative h-64 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                                                    {membre.image ? (
                                                        <>
                                                            <img
                                                                src={membre.image}
                                                                alt={`${membre.prenom} ${membre.nom}`}
                                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                                onError={(e) => {
                                                                    const target = e.target as HTMLImageElement;
                                                                    target.style.display = 'none';
                                                                }}
                                                            />
                                                            {/* Overlay gradient pour améliorer la lisibilité du texte */}
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                                                        </>
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-slate-200 to-slate-300">
                                                            <div className="text-6xl font-bold text-slate-400 opacity-80">
                                                                {initials}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Badge de titre positionné sur l'image */}
                                                    <div className="absolute bottom-4 left-4 right-4">
                                                        <div className={`inline-flex px-4 py-2 rounded-full text-sm font-semibold border ${styles.badge} backdrop-blur-sm shadow-lg`}>
                                                            {membre.titre}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Header avec informations principales */}
                                                <div className={`bg-gradient-to-r ${styles.couleur} p-6 relative overflow-hidden`}>
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                                                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>

                                                    <div className="relative z-10 text-center">
                                                        <h3 className="text-2xl font-bold text-white mb-2">
                                                            {membre.prenom} {membre.nom}
                                                        </h3>
                                                        <div className="flex justify-center space-x-2">
                                                            <div className="w-3 h-3 bg-white/30 rounded-full animate-pulse"></div>
                                                            <div className="text-white/90 text-sm font-medium">Disponible</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Contenu */}
                                                <div className="flex-1 p-6 bg-white">
                                                    {/* Informations pratiques */}
                                                    <div className="mb-6">
                                                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center space-x-3">
                                                            <div className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center">
                                                                <span className="text-pink-600 text-sm">🕒</span>
                                                            </div>
                                                            <span>Disponibilité</span>
                                                        </h4>
                                                        <div className="space-y-2">
                                                            <div className="flex items-center space-x-3 text-gray-600 text-sm">
                                                                <div className="w-5 h-5 bg-gradient-to-r from-pink-500 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                                                                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                                                </div>
                                                                <span>{membre.horaires || 'Lun - Ven: 7h30 - 17h30'}</span>
                                                            </div>
                                                            <div className="flex items-center space-x-3 text-gray-600 text-sm">
                                                                <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                                                                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                                                </div>
                                                                <span>{membre.localisation || 'Bureau d\'Accueil - Rez-de-chaussée'}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Fonctions principales */}
                                                    <div className="mb-6">
                                                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center space-x-3">
                                                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                                                <span className="text-blue-600 text-sm">🎯</span>
                                                            </div>
                                                            <span>Missions</span>
                                                        </h4>
                                                        <ul className="space-y-2">
                                                            {membre.fonctions && membre.fonctions.slice(0, 3).map((fonction, index) => (
                                                                <li key={index} className="flex items-start space-x-3 text-gray-600 text-sm leading-relaxed">
                                                                    <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                                                    </div>
                                                                    <span>{fonction}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>

                                                    {/* Compétences si disponibles */}
                                                    {membre.competences && membre.competences.length > 0 && (
                                                        <div className="mb-6">
                                                            <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center space-x-3">
                                                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                                                    <span className="text-green-600 text-sm">💼</span>
                                                                </div>
                                                                <span>Expertises</span>
                                                            </h4>
                                                            <div className="flex flex-wrap gap-2">
                                                                {membre.competences.slice(0, 4).map((competence, index) => (
                                                                    <span
                                                                        key={index}
                                                                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium hover:bg-gray-200 transition-colors duration-300"
                                                                    >
                                                                        {competence}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Contact */}
                                                    <div className="border-t border-gray-100 pt-4">
                                                        <div className="space-y-3">
                                                            {membre.email && (
                                                                <a
                                                                    href={`mailto:${membre.email}`}
                                                                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-pink-50 transition-all duration-300 group/contact border border-gray-100 hover:border-pink-200"
                                                                >
                                                                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover/contact:scale-110">
                                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                                        </svg>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="text-xs text-gray-500 font-medium">Email</div>
                                                                        <div className="text-gray-900 font-semibold text-sm truncate">{membre.email}</div>
                                                                    </div>
                                                                </a>
                                                            )}

                                                            {membre.telephone && (
                                                                <a
                                                                    href={`tel:${membre.telephone.replace(/\s/g, '')}`}
                                                                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl hover:bg-green-50 transition-all duration-300 group/contact border border-gray-100 hover:border-green-200"
                                                                >
                                                                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover/contact:scale-110">
                                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                                        </svg>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="text-xs text-gray-500 font-medium">Téléphone</div>
                                                                        <div className="text-gray-900 font-semibold text-sm">{membre.telephone}</div>
                                                                    </div>
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                {/* Section Services - Style similaire */}
                <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-white to-transparent z-10"></div>
                    <div className="container mx-auto px-6 relative z-20">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                                Nos{' '}
                                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    Services
                                </span>
                            </h2>
                            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                                Une gamme complète de services administratifs pour répondre à tous vos besoins
                            </p>
                        </div>

                        {secretariatServices.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="text-gray-500 text-lg">
                                    Aucun service n'est actuellement disponible.
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
                                {secretariatServices.map((service) => (
                                    <div key={service.id} className="group relative">
                                        <div className="relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-4 overflow-hidden border border-gray-100 h-full">
                                            {/* Icone avec fond gradient */}
                                            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                                                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                                                    <span className="text-2xl text-white">{getServiceIcon(service.titre)}</span>
                                                </div>
                                            </div>

                                            {/* Contenu */}
                                            <div className="pt-16 pb-8 px-6 text-center h-full flex flex-col">
                                                <h3 className="text-xl font-bold text-gray-900 mb-3">{service.titre}</h3>
                                                <p className="text-gray-600 mb-6 flex-grow">{service.description}</p>

                                                {/* Détails au survol */}
                                                <div className="mt-auto">
                                                    <div className="max-h-0 group-hover:max-h-96 overflow-hidden transition-all duration-500">
                                                        <div className="pt-4 border-t border-gray-200">
                                                            <ul className="space-y-2 text-sm text-gray-600">
                                                                {service.details?.map((detail, idx) => (
                                                                    <li key={idx} className="flex items-center justify-center space-x-2">
                                                                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                                                                        <span>{detail}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                    <div className="w-12 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mt-4 group-hover:w-24 transition-all duration-500"></div>
                                                </div>
                                            </div>

                                            {/* Effet de bordure animé */}
                                            <div className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-border opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10">
                                                <div className="absolute inset-[2px] rounded-2xl bg-white -z-10"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>


                <Footer />
            </div>

            {/* Animation CSS */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(180deg); }
                }
                @keyframes twinkle {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.2); }
                }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.1; transform: scale(1); }
                    50% { opacity: 0.15; transform: scale(1.05); }
                }
                @keyframes pulse-slower {
                    0%, 100% { opacity: 0.05; transform: scale(1); }
                    50% { opacity: 0.1; transform: scale(1.03); }
                }
                .perspective-1000 {
                    perspective: 1000px;
                }
                .shadow-3xl {
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                }
                .animate-float {
                    animation: float 8s ease-in-out infinite;
                }
                .animate-twinkle {
                    animation: twinkle 3s ease-in-out infinite;
                }
                .animate-pulse-slow {
                    animation: pulse-slow 6s ease-in-out infinite;
                }
                .animate-pulse-slower {
                    animation: pulse-slower 8s ease-in-out infinite;
                }
            `}</style>
        </>
    );
}
