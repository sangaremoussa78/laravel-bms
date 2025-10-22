// layouts/AppLayout.tsx
import { Head, Link, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { useState, useEffect, ReactNode } from 'react';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  showHero?: boolean;
}

export default function AppLayout({ children, title = "Bata Multi Service - Leader en Sécurité & Gardiennage", showHero = false }: AppLayoutProps) {
  const { auth } = usePage<SharedData>().props;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [currentText, setCurrentText] = useState(0);

  // Textes dynamiques pour le header
  const dynamicTexts = [
    "Sécurité & Gardiennage",
    "Protection 24h/24",
    "Surveillance Intelligente",
    "Experts Certifiés"
  ];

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

  useEffect(() => {
    const textInterval = setInterval(() => {
      setCurrentText((prev) => (prev + 1) % dynamicTexts.length);
    }, 3000);

    let slideInterval: NodeJS.Timeout;

    if (showHero && isAutoPlaying) {
      slideInterval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
      }, 5000);
    }

    return () => {
      clearInterval(textInterval);
      if (slideInterval) clearInterval(slideInterval);
    };
  }, [showHero, isAutoPlaying]);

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

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  return (
    <>
      <Head title={title}>
        <link rel="preconnect" href="https://fonts.bunny.net" />
        <link
          href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
          rel="stylesheet"
        />
      </Head>

      <div className="min-h-screen bg-white text-gray-900 font-instrument">
        {/* Header */}
        <Header 
          dynamicTexts={dynamicTexts}
          currentText={currentText}
          auth={auth}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
        />

        {/* Hero Section Conditionnelle */}
        {showHero && (
          <HeroSection 
            heroSlides={heroSlides}
            currentSlide={currentSlide}
            nextSlide={nextSlide}
            prevSlide={prevSlide}
            goToSlide={goToSlide}
          />
        )}

        {/* Contenu Principal */}
        <main className={showHero ? '' : 'pt-24'}>
          {children}
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </>
  );
}

// Composant Header séparé
function Header({ dynamicTexts, currentText, auth, isMenuOpen, setIsMenuOpen }: any) {
  return (
    <header className="fixed top-0 w-full bg-white/98 backdrop-blur-2xl z-50 shadow-2xl border-b border-gray-200/60">
      <div className="container mx-auto px-6 py-4">
        <nav className="flex items-center justify-between">
          {/* Logo */}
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

          {/* Navigation Desktop */}
          <div className="hidden lg:flex items-center space-x-8">
            {[
              { name: 'Accueil', path: '/', active: true },
              { name: 'Direction', path: '/directions', active: false },
              { name: 'Services', path: '/#services', active: false },
              { name: 'A Propos', path: '/#a-propos', active: false },
              { name: 'Secretariat', path: '/secretariat', active: false },
              { name: 'Contact', path: '/#contact', active: false }
            ].map((item) => {
              const isActive = window.location.pathname === item.path || 
                             (item.path === '/#services' && window.location.hash === '#services') ||
                             (item.path === '/#a-propos' && window.location.hash === '#a-propos') ||
                             (item.path === '/#contact' && window.location.hash === '#contact');
              
              return (
                <a
                  key={item.name}
                  href={item.path}
                  className={`relative font-semibold text-lg tracking-wide transition-all duration-500 group py-3 px-4 rounded-2xl ${
                    isActive 
                      ? 'text-blue-700 bg-blue-50/80 shadow-lg' 
                      : 'text-gray-800 hover:text-blue-700'
                  }`}
                >
                  {item.name}
                  
                  {isActive && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"></div>
                  )}
                  
                  {!isActive && (
                    <>
                      <span className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:w-full transition-all duration-700 rounded-full"></span>
                      <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-blue-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                      <div className="absolute -inset-2 bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                    </>
                  )}
                </a>
              );
            })}
          </div>

          {/* Section droite avec drapeau et auth */}
          <div className="hidden lg:flex items-center space-x-6">
            {/* Drapeau du Mali */}
            <div className="flex items-center space-x-3 bg-gradient-to-r from-green-50 to-yellow-50 rounded-2xl px-4 py-2 border border-green-200 shadow-lg">
              <div className="flex items-center space-x-2">
                <div className="flex w-8 h-6 rounded shadow-lg overflow-hidden border">
                  <div className="w-1/3 bg-green-600"></div>
                  <div className="w-1/3 bg-yellow-400"></div>
                  <div className="w-1/3 bg-red-600"></div>
                </div>
                <span className="text-sm font-semibold text-gray-700">Mali</span>
              </div>
            </div>
          </div>

          {/* Menu Mobile */}
          <button
            className="lg:hidden flex flex-col space-y-1.5 p-3 bg-gray-100/80 rounded-2xl hover:bg-blue-100 transition-all duration-500 group"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-500 ${isMenuOpen ? 'rotate-45 translate-y-2 bg-blue-600' : 'group-hover:bg-blue-600'}`}></span>
            <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-300 ${isMenuOpen ? 'opacity-0' : 'group-hover:bg-blue-600'}`}></span>
            <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-500 ${isMenuOpen ? '-rotate-45 -translate-y-2 bg-blue-600' : 'group-hover:bg-blue-600'}`}></span>
          </button>
        </nav>

        {/* Menu Mobile Dropdown */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-white/98 backdrop-blur-2xl border-t border-gray-200/60 shadow-3xl animate-fadeIn">
            <div className="container mx-auto px-6 py-8 space-y-1">
              {/* Drapeau Mali version mobile */}
              <div className="flex justify-center mb-4">
                <div className="flex items-center space-x-3 bg-gradient-to-r from-green-50 to-yellow-50 rounded-2xl px-4 py-2 border border-green-200 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <div className="flex w-8 h-6 rounded shadow-lg overflow-hidden border">
                      <div className="w-1/3 bg-green-600"></div>
                      <div className="w-1/3 bg-yellow-400"></div>
                      <div className="w-1/3 bg-red-600"></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">Mali</span>
                  </div>
                </div>
              </div>

              {[
                { name: 'Accueil', path: '/' },
                { name: 'Direction', path: '/directions' },
                { name: 'Services', path: '/#services' },
                { name: 'A Propos', path: '/#a-propos' },
                { name: 'Secretariat', path: '/secretariat' },
                { name: 'Contact', path: '/#contact' }
              ].map((item) => {
                const isActive = window.location.pathname === item.path;
                return (
                  <a
                    key={item.name}
                    href={item.path}
                    className={`block py-4 px-6 font-semibold text-lg transition-all duration-500 border-b border-gray-100 hover:pl-8 rounded-xl group ${
                      isActive 
                        ? 'text-blue-700 bg-blue-50/80 shadow-md' 
                        : 'text-gray-800 hover:text-blue-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        isActive ? 'bg-blue-600' : 'bg-blue-600 opacity-0 group-hover:opacity-100'
                      } transition-opacity duration-300`}></div>
                      <span>{item.name}</span>
                      {isActive && (
                        <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

// Composant Hero Section séparé
function HeroSection({ heroSlides, currentSlide, nextSlide, prevSlide, goToSlide }: any) {
  return (
    <section id="accueil" className="pt-24 relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Carousel Container */}
      <div className="absolute inset-0">
        {heroSlides.map((slide: any, index: number) => (
          <div
            key={index}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${slide.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          />
        ))}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/60 to-purple-900/70"></div>

        {/* Effet de particules */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white rounded-full mix-blend-overlay filter blur-xl animate-pulse"></div>
          <div className="absolute bottom-1/3 right-1/3 w-24 h-24 bg-blue-300 rounded-full mix-blend-overlay filter blur-xl animate-pulse animation-delay-2000"></div>
        </div>
      </div>

      {/* Contenu du Slide Actuel */}
      <div className="container mx-auto px-6 py-24 relative z-10">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in">
            {heroSlides[currentSlide].title}{' '}
            <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
              {heroSlides[currentSlide].highlighted}
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed animate-fade-in-up">
            {heroSlides[currentSlide].description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up">
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-3">
              <span>📋</span>
              <span>{heroSlides[currentSlide].button1}</span>
            </button>
            <button className="border-2 border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-3">
              <span>📞</span>
              <span>{heroSlides[currentSlide].button2}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contrôles de Navigation */}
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
        {heroSlides.map((_: any, index: number) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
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
          <span className="text-lg text-white/60">{String(heroSlides.length).padStart(2, '0')}</span>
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
  );
}

// Composant Footer séparé
function Footer() {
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
    }
  ];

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
  );
}