// Types TypeScript basés sur votre modèle Contact
interface ContactData {
    id: number;
    titre: string;
    details: string;
    ville: string;
    horaires: string;
    description: string;
    couleur: string;
    ordre: number;
    est_actif: boolean;
}

interface ContactProps {
    contactsData?: ContactData[];
}

export default function Contact({ contactsData }: ContactProps) {
    // Utiliser les données dynamiques ou les données par défaut
    const contactItems = contactsData && contactsData.length > 0 ? contactsData : [];

    if (!contactsData) {
        return (
            <section id="contact" className="py-30 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
                <div className="container mx-auto px-6 text-center">
                    <p>Chargement des informations de contact...</p>
                </div>
            </section>
        );
    }

    return (
        <section id="contact" className="py-30 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
            {/* Éléments décoratifs animés plus grands */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-200 mix-blend-multiply filter blur-2xl opacity-20 animate-blob"></div>
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-200 mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-16 left-1/2 w-96 h-96 bg-cyan-200 mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-4000"></div>

            <div className="container mx-auto px-6 relative z-10">
                {/* En-tête élégant plus grand */}
                <div className="text-center mb-20">
                    <div className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl font-semibold mb-8 shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105 cursor-pointer">
                        <span className="w-3 h-3 bg-white mr-3 animate-ping"></span>
                        📍 Nous Trouver & Nous Contacter
                    </div>
                    <h2 className="text-6xl md:text-8xl font-bold text-gray-900 mb-8">
                        Contactez-{' '}
                        <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                            Nous
                        </span>
                    </h2>
                    <p className="text-3xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                        Visitez notre <span className="font-semibold text-blue-600">siège principal</span> ou contactez-nous
                        pour une <span className="font-semibold text-purple-600">consultation personnalisée gratuite</span>
                    </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-16 max-w-8xl mx-auto">
                    {/* Informations de contact - Plus large */}
                    <div className="xl:col-span-1 space-y-8">
                        <div className="bg-white/80 backdrop-blur-lg p-10 shadow-3xl">
                            <h3 className="text-4xl font-bold text-gray-900 mb-8">
                                Nos Coordonnées Complètes
                            </h3>

                            <div className="space-y-8">
                                {contactItems.map((contact, index) => (
                                    <ContactCard key={contact.id} contact={contact} />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Carte Google Maps - ENORMEMENT plus grande */}
                    <div className="xl:col-span-2 space-y-8">
                        <div className="bg-white/80 backdrop-blur-lg shadow-3xl overflow-hidden h-full min-h-[800px]">
                            {/* En-tête de la carte amélioré */}
                            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-3xl font-bold mb-3 flex items-center">
                                            <span className="text-2xl mr-4">📍</span>
                                            Notre Siège Principal à Abidjan
                                        </h3>
                                        <p className="text-blue-100 text-xl">Tour BMS, Avenue Chardy - Plateau, Abidjan, Côte d'Ivoire</p>
                                    </div>
                                    <div className="bg-white/20 backdrop-blur-sm px-4 py-2">
                                        <span className="text-green-300 font-semibold flex items-center">
                                            <span className="w-2 h-2 bg-green-400 mr-2 animate-pulse"></span>
                                            OUVERT MAINTENANT
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Conteneur de la carte - TRÈS grand */}
                            <div className="relative h-[700px] bg-gray-200">
                                {/* Carte Google Maps intégrée - Taille maximisée */}
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3972.09122354976!2d-4.020466925018312!3d5.325733394749223!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNcKwMTknMzIuNiJOIDTCsDAxJzEzLjgiVw!5e0!3m2!1sfr!2sci!4v1690000000000!5m2!1sfr!2sci"
                                    width="100%"
                                    height="100%"
                                    style={{
                                        border: 0,
                                        filter: 'grayscale(0.1) contrast(1.1) saturate(1.2)',
                                    }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="absolute inset-0"
                                    title="Localisation Bata Multi Service - Siège Principal Abidjan, Plateau"
                                />

                                {/* Marqueur personnalisé amélioré */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                    <div className="animate-bounce">
                                        <div className="bg-red-600 text-white p-5 shadow-3xl relative">
                                            <span className="text-3xl">🏢</span>
                                            <div className="absolute -top-3 -right-3 bg-yellow-400 text-gray-900 text-sm font-bold px-3 py-2 shadow-lg">
                                                BMS
                                            </div>
                                        </div>
                                        <div className="w-8 h-8 bg-red-600 transform rotate-45 mx-auto -mt-4 shadow-2xl"></div>
                                    </div>
                                </div>

                                {/* Indicateur de zoom amélioré */}
                                <div className="absolute top-8 right-8 bg-black/80 text-white p-4 backdrop-blur-sm">
                                    <div className="text-center">
                                        <div className="text-base text-gray-300 mb-2">Contrôles</div>
                                        <div className="flex items-center space-x-4 text-xl">
                                            <button className="w-12 h-12 bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-all duration-300 hover:scale-110">
                                                −
                                            </button>
                                            <span className="mx-1 text-gray-400">|</span>
                                            <button className="w-12 h-12 bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-all duration-300 hover:scale-110">
                                                +
                                            </button>
                                        </div>
                                        <div className="mt-3 text-xs text-gray-400">
                                            Zoom interactif
                                        </div>
                                    </div>
                                </div>

                                {/* Échelle de la carte */}
                                <div className="absolute bottom-32 left-8 bg-black/70 text-white p-3 backdrop-blur-sm">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-16 h-1 bg-white"></div>
                                        <span className="text-sm">100 m</span>
                                    </div>
                                </div>

                                {/* Boussole */}
                                <div className="absolute top-24 right-8 bg-black/70 text-white p-3 backdrop-blur-sm">
                                    <div className="text-center">
                                        <div className="text-2xl mb-1">↑</div>
                                        <div className="text-xs text-gray-300">N</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ContactStyles />
        </section>
    );
}

// Sous-composant ContactCard
function ContactCard({ contact }: { contact: ContactData }) {
    return (
        <div className="group p-8 bg-gradient-to-r from-white/80 to-white/60 backdrop-blur-lg transition-all duration-500 transform hover:-translate-y-2 cursor-pointer hover:shadow-2xl">
            <div className="flex items-start space-x-6">
                <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-2xl mb-3">{contact.titre}</h4>
                    <p className="text-gray-700 font-semibold text-xl mb-2">{contact.details}</p>
                    <p className="text-blue-600 text-lg font-medium mb-3">{contact.ville}</p>
                    <p className="text-gray-500 text-base mb-3">{contact.horaires}</p>
                    <p className="text-gray-600 text-sm leading-relaxed">{contact.description}</p>
                </div>
            </div>
        </div>
    );
}

function ContactStyles() {
    return (
        <style>{`
            @keyframes blob {
                0% { transform: translate(0px, 0px) scale(1); }
                33% { transform: translate(50px, -60px) scale(1.1); }
                66% { transform: translate(-30px, 30px) scale(0.9); }
                100% { transform: translate(0px, 0px) scale(1); }
            }
            .animate-blob {
                animation: blob 8s infinite;
            }
            .animation-delay-2000 {
                animation-delay: 2s;
            }
            .animation-delay-4000 {
                animation-delay: 4s;
            }

            /* Styles pour les inputs */
            input:focus, textarea:focus, select:focus {
                outline: none;
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }

            /* Amélioration du conteneur principal */
            .max-w-8xl {
                max-width: 96rem;
            }
        `}</style>
    );
}
