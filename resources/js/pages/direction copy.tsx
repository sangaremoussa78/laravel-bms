import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
export default function Directions() {
    const { auth } = usePage<SharedData>().props;
       const [isMenuOpen, setIsMenuOpen] = useState(false);
       const [currentSlide, setCurrentSlide] = useState(0);
          const [isAutoPlaying, setIsAutoPlaying] = useState(true);
 
      
       const [currentText, setCurrentText] = useState(0);
   
   
       // Données du carousel Hero
       const heroSlides = [
           {
               image: "/images/hero-security-1.jpg",
               title: "Votre Sécurité,",
               highlighted: "Notre Priorité",
               description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
               button1: "Demander un Devis Gratuit",
               button2: "📞 27 20 21 22 23"
           },
           {
               image: "/images/hero-surveillance-2.jpg",
               title: "Surveillance Avancée",
               highlighted: "Haute Technologie",
               description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
               button1: "Découvrir nos Solutions",
               button2: "🎥 Voir la Démo"
           },
           {
               image: "/images/hero-team-3.jpg",
               title: "Équipe d'Experts",
               highlighted: "Professionnels Certifiés",
               description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
               button1: "Rencontrer notre Équipe",
               button2: "📋 Nos Certifications"
           },
           {
               image: "/images/hero-event-4.jpg",
               title: "Sécurité Événementielle",
               highlighted: "Sur Mesure",
               description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
               button1: "Planifier un Événement",
               button2: "📅 Prendre Rendez-vous"
           }
       ];
      
    // Textes dynamiques pour le header
    const dynamicTexts = [
        "Sécurité & Gardiennage",
        "Protection 24h/24",
        "Surveillance Intelligente",
        "Experts Certifiés"
    ];
const services = [
        {
            icon: "🛡️",
            title: "Gardiennage Professionnel",
            description: "Agents de sécurité formés et équipés pour une protection optimale",
            features: ["Agents certifiés", "Surveillance 24h/24", "Rondes régulières", "Rapports détaillés"],
            price: "À partir de 500.000 FCFA/mois"
        },
        {
            icon: "📹",
            title: "Vidéo Surveillance",
            description: "Systèmes de surveillance haute définition avec monitoring",
            features: ["Caméras 4K", "Stockage cloud", "Détection mouvement", "Alertes temps réel"],
            price: "À partir de 300.000 FCFA/mois"
        },
        {
            icon: "🎪",
            title: "Sécurité Événementielle",
            description: "Gestion complète de la sécurité pour vos événements",
            features: ["Gestion des foules", "Contrôle d'accès", "Sécurité VIP", "Plan d'urgence"],
            price: "Sur devis personnalisé"
        },
        {
            icon: "🚨",
            title: "Alarme & Télésurveillance",
            description: "Systèmes d'alarme connectés avec intervention rapide",
            features: ["Centrale 24/7", "Intervention 15min", "Capteurs intelligents", "Application mobile"],
            price: "À partir de 200.000 FCFA/mois"
        },
        {
            icon: "🔐",
            title: "Contrôle d'Accès",
            description: "Solutions modernes de contrôle et gestion des accès",
            features: ["Badges électroniques", "Reconnaissance faciale", "Historique complet", "Accès temporaires"],
            price: "À partir de 250.000 FCFA/mois"
        },
        {
            icon: "💼",
            title: "Consulting Sécurité",
            description: "Audit et conseil pour optimiser votre sécurité",
            features: ["Audit complet", "Plan personnalisé", "Formation équipe", "Conformité légale"],
            price: "Sur devis personnalisé"
        }
    ];

     useEffect(() => {
        const textInterval = setInterval(() => {
            setCurrentText((prev) => (prev + 1) % dynamicTexts.length);
        }, 3000);

        let slideInterval: NodeJS.Timeout;

        if (isAutoPlaying) {
            slideInterval = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
            }, 5000);
        }
        return () => {
            clearInterval(textInterval);
            if (slideInterval) clearInterval(slideInterval);
       
        };
    }, [isAutoPlaying]);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };
 
const equipeDirection = [
        {
            id: 1,
            image: "/images/directeur.jpg",
            nom: "DIALLO",
            prenom: "Mamadou",
            titre: "Directeur Général",
            fonctions: [
                "Définition de la stratégie globale de l'entreprise",
                "Supervision de tous les départements opérationnels",
                "Représentation légale de Bata Multi Service",
                "Gestion des partenariats stratégiques",
                "Pilotage de la croissance et du développement"
            ],
            email: "m.diallo@batamultiservice.com",
            telephone: "+225 27 20 21 22 23",
            couleur: "from-blue-600 to-blue-800",
            badge: "bg-blue-100 text-blue-800"
        },
        {
            id: 2,
            image: "/images/directeur-adjoint.jpg",
            nom: "CAMARA",
            prenom: "Fatoumata",
            titre: "Directrice Adjointe",
            fonctions: [
                "Appui au Directeur Général dans la gestion quotidienne",
                "Coordination des équipes opérationnelles",
                "Optimisation des processus internes",
                "Gestion de la relation client premium",
                "Contrôle de la qualité des services"
            ],
            email: "f.camara@batamultiservice.com",
            telephone: "+225 27 24 25 26 27",
            couleur: "from-purple-600 to-purple-800",
            badge: "bg-purple-100 text-purple-800"
        },
        {
            id: 3,
            image: "/images/superviseur.jpg",
            nom: "BARRY",
            prenom: "Ibrahim",
            titre: "Superviseur Général",
            fonctions: [
                "Encadrement des équipes sur le terrain",
                "Contrôle qualité des prestations de services",
                "Formation et développement du personnel",
                "Gestion des plannings et des ressources",
                "Rapport d'activité quotidien à la direction"
            ],
            email: "i.barry@batamultiservice.com",
            telephone: "+225 27 28 29 30 31",
            couleur: "from-emerald-600 to-emerald-800",
            badge: "bg-emerald-100 text-emerald-800"
        }
    ];
    return (
                <>
                    <Head title="Bata Multi Service - Leader en Sécurité & Gardiennage">
                        <link rel="preconnect" href="https://fonts.bunny.net" />
                        <link
                            href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                            rel="stylesheet"
                        />
                    </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                {/* Header Élégant */}
                <header className="fixed top-0 w-full bg-white/98 backdrop-blur-2xl z-50 shadow-2xl border-b border-gray-200/60">
                    <div className="container mx-auto px-6 py-4">
                        <nav className="flex items-center justify-between">
                            {/* Logo avec versions desktop et mobile */}
                            <a
                                href="/"
                                className="flex items-center group cursor-pointer transition-all duration-500 hover:scale-105"
                            >
                                <div className="relative">
                                    {/* Version Desktop */}
                                    <div className="hidden lg:block">
                                        <div className="w-16 h-16 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 rounded-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-700 shadow-2xl hover:shadow-3xl group-hover:rotate-3 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                                            <span className="text-white font-bold text-2xl relative z-10">BMS</span>
                                        </div>
                                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl opacity-0 group-hover:opacity-100 blur transition-all duration-500 -z-10"></div>
                                    </div>

                                    {/* Version Mobile */}
                                    <div className="lg:hidden">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-500 shadow-xl hover:shadow-2xl group-hover:rotate-2 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                                            <span className="text-white font-bold text-lg relative z-10">BMS</span>
                                        </div>
                                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl opacity-0 group-hover:opacity-100 blur transition-all duration-300 -z-10"></div>
                                    </div>
                                </div>

                                {/* Texte - Version Desktop */}
                                <div className="hidden lg:flex lg:flex-col lg:ml-5">
                                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent tracking-tight">
                                        Bata Multi Service
                                    </h1>
                                    <div className="h-7 overflow-hidden mt-1">
                                        <p className="text-sm text-gray-600 font-medium transition-transform duration-700 transform -translate-y-0 italic">
                                            {dynamicTexts[currentText]}
                                        </p>
                                    </div>
                                </div>

                                {/* Texte - Version Mobile */}
                                <div className="lg:hidden flex flex-col ml-3">
                                    <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent tracking-tight">
                                        Bata Multi Service
                                    </h1>
                                    <div className="h-6 overflow-hidden">
                                        <p className="text-xs text-gray-600 font-medium transition-transform duration-500 transform -translate-y-0 italic">
                                            {dynamicTexts[currentText]}
                                        </p>
                                    </div>
                                </div>
                            </a>
                            {/* Navigation Desktop élégante */}
                            <div className="hidden lg:flex items-center space-x-12">
                                {[
                                    { name: 'Accueil', path: '/' },
                                    { name: 'Direction', path: '/directions' },
                                    { name: 'Services', path: '/#services' },
                                    { name: 'A Propos', path: '/#a-propos' },
                                    { name: 'Secretariat', path: '/secretariat' },
                                    { name: 'Contact', path: '/#contact' }
                                ].map((item) => (
                                    <a
                                        key={item.name}
                                        href={item.path}
                                        className="relative text-gray-800 hover:text-blue-700 font-semibold text-lg tracking-wide transition-all duration-500 group py-3"
                                    >
                                        {item.name}
                                        <span className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:w-full transition-all duration-700 rounded-full"></span>
                                        <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-blue-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                                        <div className="absolute -inset-2 bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                                    </a>
                                ))}
                            </div>

                            {/* Section utilisateur connecté uniquement */}
                            <div className="hidden lg:flex items-center space-x-4">
                                {auth.user && (
                                    <a
                                        href="/dashboard"
                                        className="relative overflow-hidden bg-gradient-to-r from-blue-700 to-indigo-800 px-8 py-3.5 rounded-2xl text-white font-bold shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 group"
                                    >
                                        <span className="relative z-10 flex items-center space-x-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span>Tableau de Bord</span>
                                        </span>
                                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-800 to-blue-900 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500"></div>
                                    </a>
                                )}
                            </div>

                            {/* Menu Mobile premium */}
                            <button
                                className="lg:hidden flex flex-col space-y-1.5 p-3 bg-gray-100/80 rounded-2xl hover:bg-blue-100 transition-all duration-500 group"
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                            >
                                <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-500 ${isMenuOpen ? 'rotate-45 translate-y-2 bg-blue-600' : 'group-hover:bg-blue-600'}`}></span>
                                <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-300 ${isMenuOpen ? 'opacity-0' : 'group-hover:bg-blue-600'}`}></span>
                                <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-500 ${isMenuOpen ? '-rotate-45 -translate-y-2 bg-blue-600' : 'group-hover:bg-blue-600'}`}></span>
                            </button>
                        </nav>

                        {/* Menu Mobile Dropdown élégant */}
                        {isMenuOpen && (
                            <div className="lg:hidden absolute top-full left-0 w-full bg-white/98 backdrop-blur-2xl border-t border-gray-200/60 shadow-3xl animate-fadeIn">
                                <div className="container mx-auto px-6 py-8 space-y-1">
                                    {[
                                        { name: 'Accueil', path: '/' },
                                        { name: 'Direction', path: '/directions' },
                                        { name: 'Services', path: '/#services' },
                                        { name: 'A Propos', path: '/#a-propos' },
                                        { name: 'Secretariat', path: '/secretariat' },
                                        { name: 'Contact', path: '/#contact' }
                                    ].map((item) => (
                                        <a
                                            key={item.name}
                                            href={item.path}
                                            className="block py-4 px-6 text-gray-800 hover:text-blue-700 font-semibold text-lg transition-all duration-500 border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:pl-8 rounded-xl group"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            <div className="flex items-center space-x-3">
                                                <div className="w-2 h-2 bg-blue-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                                <span>{item.name}</span>
                                            </div>
                                        </a>
                                    ))}

                                    {/* Section Dashboard mobile */}
                                    {auth.user && (
                                        <div className="pt-6 border-t border-gray-200">
                                            <a
                                                href="/dashboard"
                                                className="block w-full text-center bg-gradient-to-r from-blue-700 to-indigo-800 py-4 rounded-2xl text-white font-bold shadow-lg hover:shadow-xl transition-all duration-500 transform hover:scale-105"
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Tableau de Bord
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </header>
                {/* Section Hero avec Panorama */}
                <section id="accueil" className="pt-24 relative min-h-screen flex items-center justify-center overflow-hidden">
                    {/* Carousel Container */}
                    <div className="absolute inset-0">
                        {[
                            {
                                image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                title: "Votre Sécurité,",
                                highlighted: "Notre Priorité",
                                description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
                                button1: "Demander un Devis Gratuit",
                                button2: "📞 27 20 21 22 23"
                            },
                            {
                                image: "https://images.unsplash.com/photo-1551524164-6ca5e3aa1c04?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                title: "Surveillance Avancée",
                                highlighted: "Haute Technologie",
                                description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
                                button1: "Découvrir nos Solutions",
                                button2: "🎥 Voir la Démo"
                            },
                            {
                                image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                title: "Équipe d'Experts",
                                highlighted: "Professionnels Certifiés",
                                description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
                                button1: "Rencontrer notre Équipe",
                                button2: "📋 Nos Certifications"
                            },
                            {
                                image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                title: "Sécurité Événementielle",
                                highlighted: "Sur Mesure",
                                description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
                                button1: "Planifier un Événement",
                                button2: "📅 Prendre Rendez-vous"
                            }
                        ].map((slide, index) => (
                            <div
                                key={index}
                                className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'
                                    }`}
                                style={{
                                    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${slide.image})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat'
                                }}
                            />
                        ))}

                        {/* Overlay gradient amélioré */}
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/60 to-purple-900/70"></div>

                        {/* Effet de particules subtil */}
                        <div className="absolute inset-0 opacity-10">
                            <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white rounded-full mix-blend-overlay filter blur-xl animate-pulse"></div>
                            <div className="absolute bottom-1/3 right-1/3 w-24 h-24 bg-blue-300 rounded-full mix-blend-overlay filter blur-xl animate-pulse animation-delay-2000"></div>
                        </div>
                    </div>

                    {/* Contenu du Slide Actuel */}
                    <div className="container mx-auto px-6 py-24 relative z-10">
                        <div className="max-w-4xl mx-auto text-center text-white">
                            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in">
                                {[
                                    {
                                        image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Votre Sécurité,",
                                        highlighted: "Notre Priorité",
                                        description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
                                        button1: "Demander un Devis Gratuit",
                                        button2: "📞 27 20 21 22 23"
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1551524164-6ca5e3aa1c04?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Surveillance Avancée",
                                        highlighted: "Haute Technologie",
                                        description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
                                        button1: "Découvrir nos Solutions",
                                        button2: "🎥 Voir la Démo"
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Équipe d'Experts",
                                        highlighted: "Professionnels Certifiés",
                                        description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
                                        button1: "Rencontrer notre Équipe",
                                        button2: "📋 Nos Certifications"
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Sécurité Événementielle",
                                        highlighted: "Sur Mesure",
                                        description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
                                        button1: "Planifier un Événement",
                                        button2: "📅 Prendre Rendez-vous"
                                    }
                                ][currentSlide].title}{' '}
                                <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
                                    {[
                                        {
                                            image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Votre Sécurité,",
                                            highlighted: "Notre Priorité",
                                            description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
                                            button1: "Demander un Devis Gratuit",
                                            button2: "📞 27 20 21 22 23"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1551524164-6ca5e3aa1c04?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Surveillance Avancée",
                                            highlighted: "Haute Technologie",
                                            description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
                                            button1: "Découvrir nos Solutions",
                                            button2: "🎥 Voir la Démo"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Équipe d'Experts",
                                            highlighted: "Professionnels Certifiés",
                                            description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
                                            button1: "Rencontrer notre Équipe",
                                            button2: "📋 Nos Certifications"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Sécurité Événementielle",
                                            highlighted: "Sur Mesure",
                                            description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
                                            button1: "Planifier un Événement",
                                            button2: "📅 Prendre Rendez-vous"
                                        }
                                    ][currentSlide].highlighted}
                                </span>
                            </h1>
                            <p className="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed animate-fade-in-up">
                                {[
                                    {
                                        image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Votre Sécurité,",
                                        highlighted: "Notre Priorité",
                                        description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
                                        button1: "Demander un Devis Gratuit",
                                        button2: "📞 27 20 21 22 23"
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1551524164-6ca5e3aa1c04?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Surveillance Avancée",
                                        highlighted: "Haute Technologie",
                                        description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
                                        button1: "Découvrir nos Solutions",
                                        button2: "🎥 Voir la Démo"
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Équipe d'Experts",
                                        highlighted: "Professionnels Certifiés",
                                        description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
                                        button1: "Rencontrer notre Équipe",
                                        button2: "📋 Nos Certifications"
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                        title: "Sécurité Événementielle",
                                        highlighted: "Sur Mesure",
                                        description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
                                        button1: "Planifier un Événement",
                                        button2: "📅 Prendre Rendez-vous"
                                    }
                                ][currentSlide].description}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up">
                                <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-3">
                                    <span>📋</span>
                                    <span>{[
                                        {
                                            image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Votre Sécurité,",
                                            highlighted: "Notre Priorité",
                                            description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
                                            button1: "Demander un Devis Gratuit",
                                            button2: "📞 27 20 21 22 23"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1551524164-6ca5e3aa1c04?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Surveillance Avancée",
                                            highlighted: "Haute Technologie",
                                            description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
                                            button1: "Découvrir nos Solutions",
                                            button2: "🎥 Voir la Démo"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Équipe d'Experts",
                                            highlighted: "Professionnels Certifiés",
                                            description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
                                            button1: "Rencontrer notre Équipe",
                                            button2: "📋 Nos Certifications"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Sécurité Événementielle",
                                            highlighted: "Sur Mesure",
                                            description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
                                            button1: "Planifier un Événement",
                                            button2: "📅 Prendre Rendez-vous"
                                        }
                                    ][currentSlide].button1}</span>
                                </button>
                                <button className="border-2 border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-3">
                                    <span>📞</span>
                                    <span>{[
                                        {
                                            image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Votre Sécurité,",
                                            highlighted: "Notre Priorité",
                                            description: "Leader en solutions de sécurité innovantes avec plus de 15 ans d'expertise. Protection 24h/24, 7j/7 avec des technologies de pointe.",
                                            button1: "Demander un Devis Gratuit",
                                            button2: "📞 27 20 21 22 23"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1551524164-6ca5e3aa1c04?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Surveillance Avancée",
                                            highlighted: "Haute Technologie",
                                            description: "Systèmes de surveillance intelligente avec IA, détection de mouvement et monitoring 24/7 pour une protection optimale.",
                                            button1: "Découvrir nos Solutions",
                                            button2: "🎥 Voir la Démo"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Équipe d'Experts",
                                            highlighted: "Professionnels Certifiés",
                                            description: "Plus de 500 agents formés et certifiés, disponibles 24h/24 pour assurer votre sécurité partout en Côte d'Ivoire.",
                                            button1: "Rencontrer notre Équipe",
                                            button2: "📋 Nos Certifications"
                                        },
                                        {
                                            image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
                                            title: "Sécurité Événementielle",
                                            highlighted: "Sur Mesure",
                                            description: "Gestion complète de la sécurité pour vos événements publics et privés avec des solutions adaptées à chaque situation.",
                                            button1: "Planifier un Événement",
                                            button2: "📅 Prendre Rendez-vous"
                                        }
                                    ][currentSlide].button2}</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Contrôles de Navigation du Carousel */}
                    <button
                        onClick={prevSlide}
                        className="absolute left-4 lg:left-8 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-300 group shadow-2xl"
                    >
                        <span className="text-2xl transform group-hover:-translate-x-1 transition-transform">‹</span>
                    </button>

                    <button
                        onClick={nextSlide}
                        className="absolute right-4 lg:right-8 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-300 group shadow-2xl"
                    >
                        <span className="text-2xl transform group-hover:translate-x-1 transition-transform">›</span>
                    </button>

                    {/* Indicateurs de Slide */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-3">
                        {[0, 1, 2, 3].map((index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentSlide(index)}
                                className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentSlide
                                    ? 'bg-orange-500 scale-125 shadow-lg'
                                    : 'bg-white/50 hover:bg-white/80'
                                    }`}
                            />
                        ))}
                    </div>

                    {/* Compteur de Slides */}
                    <div className="absolute top-1/2 right-8 transform -translate-y-1/2 z-20 hidden lg:block">
                        <div className="text-white text-center bg-black/30 backdrop-blur-sm rounded-lg px-4 py-2 shadow-2xl">
                            <span className="text-2xl font-bold">{String(currentSlide + 1).padStart(2, '0')}</span>
                            <span className="text-white/60 mx-2">/</span>
                            <span className="text-lg text-white/60">{String(4).padStart(2, '0')}</span>
                        </div>
                    </div>

                    {/* Scroll Indicator */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
                        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center shadow-2xl">
                            <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
                        </div>
                    </div>

                    {/* Animation CSS */}
                    <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(50px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 1s ease-out;
        }
        .animate-fade-in-up {
            animation: fade-in-up 1s ease-out 0.3s both;
        }
        .animation-delay-2000 {
            animation-delay: 2s;
        }
    `}</style>
                </section>
            {/* Header identique à la page d'accueil */}
         
            {/* Section Équipe de Direction */}
       <section id="equipe" className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 overflow-hidden">
    {/* Éléments décoratifs animés */}
    <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-screen filter blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/2 right-20 w-80 h-80 bg-purple-500/10 rounded-full mix-blend-screen filter blur-3xl animate-pulse-slower"></div>
        <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-cyan-500/10 rounded-full mix-blend-screen filter blur-2xl animate-float"></div>
        
        {/* Étoiles */}
        {[...Array(20)].map((_, i) => (
            <div
                key={i}
                className="absolute w-1 h-1 bg-white/30 rounded-full animate-twinkle"
                style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animationDuration: `${3 + Math.random() * 4}s`
                }}
            />
        ))}
    </div>

    <div className="relative z-10">
        {/* Section 1: Hero de l'équipe */}
        <div className="pt-32 pb-20 text-center">
            <div className="container mx-auto px-6">
                <div className="inline-flex items-center px-8 py-4 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 mb-8">
                    <span className="w-3 h-3 bg-cyan-400 rounded-full mr-3 animate-pulse"></span>
                    <span className="text-cyan-300 font-semibold text-lg">🏆 Équipe de Direction</span>
                </div>
                
                <h1 className="text-6xl md:text-8xl font-bold text-white mb-8 leading-tight">
                    Nos <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">Leaders</span>
                </h1>
                
                <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                    Des visionnaires qui allient <span className="text-cyan-300 font-semibold">expertise stratégique</span> et 
                    <span className="text-purple-300 font-semibold"> innovation opérationnelle</span> pour redéfinir l'excellence en matière de sécurité.
                </p>
            </div>
        </div>

        {/* Section 2: Présentation des membres avec design innovant */}
        <div className="py-20">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 max-w-8xl mx-auto">
                    {equipeDirection.map((membre, index) => (
                        <div key={membre.id} className="relative group perspective-1000">
                            {/* Carte 3D avec effet de profondeur */}
                            <div className="relative transform-style-preserve-3d transition-all duration-700 group-hover:rotate-y-10 group-hover:scale-105">
                                {/* Face avant */}
                                <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/20 overflow-hidden shadow-2xl transform-style-preserve-3d">
                                    {/* Header avec effet glassmorphism */}
                                    <div className={`relative h-48 bg-gradient-to-br ${membre.couleur} p-8 overflow-hidden`}>
                                        {/* Éléments décoratifs */}
                                        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                                        <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2"></div>
                                        
                                        {/* Numéro de membre */}
                                        <div className="absolute top-6 left-6">
                                            <div className="w-12 h-12 bg-black/30 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                                                <span className="text-white font-bold text-lg">0{index + 1}</span>
                                            </div>
                                        </div>

                                        {/* Avatar circulaire avec effet neon */}
                                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                                            <div className="relative">
                                                <div className="w-24 h-24 bg-gradient-to-br from-white/20 to-white/10 rounded-3xl flex items-center justify-center backdrop-blur-sm border-2 border-white/30 shadow-2xl transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                                                    <span className="text-3xl text-white">👑</span>
                                                </div>
                                                <div className="absolute -inset-3 bg-gradient-to-r from-cyan-400/30 to-purple-400/30 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                            </div>
                                        </div>

                                        {/* Badge de position */}
                                        <div className="absolute top-6 right-6">
                                            <div className={`${membre.badge} px-4 py-2 rounded-2xl font-bold text-sm backdrop-blur-sm border border-white/20 shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                                                {membre.titre}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contenu principal */}
                                    <div className="pt-16 pb-8 px-8">
                                        {/* Nom et prénom */}
                                        <div className="text-center mb-6">
                                            <h3 className="text-2xl font-bold text-white mb-2">{membre.prenom}</h3>
                                            <h4 className="text-xl font-semibold text-gray-300">{membre.nom}</h4>
                                        </div>

                                        {/* Indicateurs de performance */}
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="text-center">
                                                <div className="text-cyan-400 text-2xl mb-1">🚀</div>
                                                <div className="text-white text-sm font-semibold">Leader</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-purple-400 text-2xl mb-1">🎯</div>
                                                <div className="text-white text-sm font-semibold">Stratège</div>
                                            </div>
                                        </div>

                                        {/* Citation ou phrase signature */}
                                        <div className="bg-white/5 rounded-2xl p-4 mb-6 border border-white/10">
                                            <p className="text-gray-300 text-sm text-center italic">
                                                "L'excellence n'est pas un acte, mais une habitude"
                                            </p>
                                        </div>

                                        {/* Bouton Voir plus */}
                                        <button className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-cyan-500/25 flex items-center justify-center space-x-2 group/btn">
                                            <span>Voir le profil</span>
                                            <span className="transform group-hover/btn:translate-x-1 transition-transform duration-300">→</span>
                                        </button>
                                    </div>

                                    {/* Effet de bordure lumineuse */}
                                    <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${membre.couleur} opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none`}></div>
                                </div>

                                {/* Ombre portée */}
                                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 transform translate-y-4 scale-105"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Section 3: Profils détaillés avec navigation */}
        <div className="py-20 bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-lg border-t border-white/10">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                        Expertise & <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Leadership</span>
                    </h2>
                    <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                        Découvrez le parcours et les compétences de nos dirigeants
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                    {equipeDirection.map((membre) => (
                        <div key={membre.id} className="group">
                            {/* Carte de profil détaillée */}
                            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/20 p-8 hover:border-cyan-400/30 transition-all duration-500 transform hover:-translate-y-2">
                                {/* En-tête du profil */}
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className={`w-16 h-16 bg-gradient-to-r ${membre.couleur} rounded-2xl flex items-center justify-center shadow-lg`}>
                                        <span className="text-2xl text-white">⭐</span>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-white">{membre.prenom} {membre.nom}</h3>
                                        <p className="text-cyan-300 font-semibold">{membre.titre}</p>
                                    </div>
                                </div>

                                {/* Fonctions principales */}
                                <div className="space-y-4 mb-6">
                                    <h4 className="text-lg font-semibold text-white flex items-center space-x-2">
                                        <span>🎯</span>
                                        <span>Missions Clés</span>
                                    </h4>
                                    <ul className="space-y-3">
                                        {membre.fonctions.slice(0, 3).map((fonction, index) => (
                                            <li key={index} className="flex items-start space-x-3 text-gray-300 text-sm">
                                                <span className="w-2 h-2 bg-cyan-400 rounded-full mt-2 flex-shrink-0"></span>
                                                <span>{fonction}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Contact */}
                                <div className="border-t border-white/20 pt-6">
                                    <div className="space-y-3">
                                        <a href={`mailto:${membre.email}`} className="flex items-center space-x-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all duration-300 group/contact">
                                            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center group-hover/contact:bg-cyan-500 transition-colors duration-300">
                                                <svg className="w-5 h-5 text-cyan-400 group-hover/contact:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <span className="text-white text-sm">{membre.email}</span>
                                        </a>
                                        <a href={`tel:${membre.telephone}`} className="flex items-center space-x-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all duration-300 group/contact">
                                            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center group-hover/contact:bg-green-500 transition-colors duration-300">
                                                <svg className="w-5 h-5 text-green-400 group-hover/contact:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                            </div>
                                            <span className="text-white text-sm">{membre.telephone}</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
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
        .transform-style-preserve-3d {
            transform-style: preserve-3d;
        }
        .group:hover .group-hover\\:rotate-y-10 {
            transform: rotateY(10deg);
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
</section>
            {/* Section Vision Stratégique */}
            <section className="py-16 bg-white/80 backdrop-blur-sm">
                <div className="container mx-auto px-6">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-3xl font-bold text-gray-900 mb-6">
                            Vision & Stratégie
                        </h2>
                        <p className="text-lg text-gray-600 leading-relaxed mb-8">
                            Notre organisation hiérarchique claire et efficace garantit une coordination 
                            optimale entre les différentes équipes et une prise de décision rapide pour 
                            répondre à vos besoins.
                        </p>
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-2xl">
                            <h3 className="text-2xl font-bold mb-4">🎯 Notre Vision Stratégique</h3>
                            <p className="text-blue-100 leading-relaxed text-lg">
                                Sous la direction de Monsieur <strong>DIALLO Mamadou</strong>, notre équipe s'engage 
                                à maintenir les plus hauts standards de qualité et d'innovation dans tous 
                                nos services, tout en cultivant des relations durables avec nos clients 
                                et partenaires.
                            </p>
                            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="text-center">
                                    <div className="text-2xl mb-2">🚀</div>
                                    <div className="font-semibold">Innovation Continue</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl mb-2">🛡️</div>
                                    <div className="font-semibold">Excellence Opérationnelle</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl mb-2">🤝</div>
                                    <div className="font-semibold">Relation Client</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        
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
                                        <h3 className="text-2xl font-bold">Bata Multi Service</h3>
                                        <p className="text-blue-200">Sécurité & Gardiennage Professionnel</p>
                                    </div>
                                </div>
                                <p className="text-blue-200 leading-relaxed mb-6">
                                    Leader en services de sécurité depuis 2008, nous offrons des solutions
                                    innovantes et sur mesure pour protéger vos biens et personnes avec
                                    l'excellence qui nous caractérise.
                                </p>
                                <div className="flex space-x-4">
                                    {['📘', '📷', '🐦', '💼'].map((icon, index) => (
                                        <div key={index} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/20 transition-colors duration-300">
                                            <span>{icon}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Services */}
                            <div>
                                <h4 className="text-lg font-semibold mb-6">Nos Services</h4>
                                <ul className="space-y-3 text-blue-200">
                                    {services.slice(0, 5).map((service, index) => (
                                        <li key={index}>
                                            <a href="#services" className="hover:text-white transition-colors duration-300 flex items-center space-x-2">
                                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                                                <span>{service.title}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Contact Footer */}
                            <div>
                                <h4 className="text-lg font-semibold mb-6">Contact Rapide</h4>
                                <address className="not-italic text-blue-200 space-y-3">
                                    <div className="flex items-center space-x-3">
                                        <span>📞</span>
                                        <span>+225 27 20 21 22 23</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <span>📧</span>
                                        <span>contact@batamultiservice.ci</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <span>🏢</span>
                                        <span>Tour BMS, Plateau Abidjan</span>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <span>🕒</span>
                                        <span>24h/24 - 7j/7</span>
                                    </div>
                                </address>
                            </div>
                        </div>

                        <div className="border-t border-white/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                            <p className="text-blue-200">
                                &copy; 2024 Bata Multi Service. Tous droits réservés.
                            </p>
                            <div className="flex space-x-6 text-sm text-blue-200">
                                <a href="#" className="hover:text-white transition-colors duration-300">Mentions légales</a>
                                <a href="#" className="hover:text-white transition-colors duration-300">Confidentialité</a>
                                <a href="#" className="hover:text-white transition-colors duration-300">CGV</a>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>      
        </>
    );
}