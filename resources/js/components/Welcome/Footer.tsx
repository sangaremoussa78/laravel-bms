import React from 'react';
import { usePage } from '@inertiajs/react';

interface FooterData {
    id: number;
    nom_entreprise: string;
    slogan: string;
    description: string;
    telephone: string;
    email: string;
    adresse: string;
    horaires: string;
    liens_services: string[];
    created_at: string;
    updated_at: string;
}

interface PageProps {
    footerData: FooterData;
    [key: string]: unknown;
}

export default function Footer() {
    const { props } = usePage<PageProps>();
    const { footerData } = props;

    // Données par défaut si le footer n'est pas configuré
    const defaultFooter = {
        nom_entreprise: "Bata Multi Service",
        slogan: "Sécurité & Gardiennage Professionnel",
        description: "Leader en services de sécurité depuis 2008, nous offrons des solutions innovantes et sur mesure pour protéger vos biens et personnes avec l'excellence qui nous caractérise.",
        telephone: "+225 27 20 21 22 23",
        email: "contact@batamultiservice.ci",
        adresse: "Tour BMS, Plateau Abidjan",
        horaires: "24h/24 - 7j/7",
        liens_services: [
            "Gardiennage Professionnel",
            "Vidéo Surveillance",
            "Sécurité Événementielle",
            "Alarme & Télésurveillance",
            "Contrôle d'Accès"
        ]
    };

    // Utiliser les données du footer ou les valeurs par défaut
    const footer = footerData || defaultFooter;

    return (
        <footer className="bg-gradient-to-br from-gray-900 to-blue-900 text-white pt-16 pb-8">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Company */}
                    <div className="col-span-1 lg:col-span-2">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl flex items-center justify-center">
                                <span className="text-white font-bold text-xl">BMS</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold">{footer.nom_entreprise}</h3>
                                <p className="text-blue-200">{footer.slogan}</p>
                            </div>
                        </div>
                        <p className="text-blue-200 leading-relaxed mb-6">
                            {footer.description}
                        </p>
                    </div>

                    {/* Services */}
                    <div>
                        <h4 className="text-lg font-semibold mb-6">Nos Services</h4>
                        <ul className="space-y-3 text-blue-200">
                            {footer.liens_services && footer.liens_services.length > 0 ? (
                                footer.liens_services.slice(0, 5).map((service, index) => (
                                    <li key={index}>
                                        <a href="#services" className="hover:text-white transition-colors duration-300 flex items-center space-x-2">
                                            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                                            <span>{service}</span>
                                        </a>
                                    </li>
                                ))
                            ) : (
                                <li className="text-blue-300 italic">Aucun service configuré</li>
                            )}
                        </ul>
                    </div>

                    {/* Contact Footer */}
                    <div>
                        <h4 className="text-lg font-semibold mb-6">Contact Rapide</h4>
                        <address className="not-italic text-blue-200 space-y-3">
                            <div className="flex items-center space-x-3">
                                <span>📞</span>
                                <span>{footer.telephone}</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span>📧</span>
                                <span>{footer.email}</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span>🏢</span>
                                <span>{footer.adresse}</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span>🕒</span>
                                <span>{footer.horaires}</span>
                            </div>
                        </address>
                    </div>
                </div>

                <div className="border-t border-white/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                    <p className="text-blue-200">
                        &copy; {new Date().getFullYear()} {footer.nom_entreprise}. Tous droits réservés.
                    </p>
                    <div className="flex space-x-6 text-sm text-blue-200">
                        <a href="#" className="hover:text-white transition-colors duration-300">Mentions légales</a>
                        <a href="#" className="hover:text-white transition-colors duration-300">Confidentialité</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
