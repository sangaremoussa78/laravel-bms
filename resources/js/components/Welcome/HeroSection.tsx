import { useState, useEffect } from 'react';

// Type pour les diapositives
interface Diapositive {
  id: number;
  titre: string;
  text_evidence: string;
  description: string;
  image: string;
  button1_text: string;
  button2_text: string;
  is_active: number;
}

interface HeroSectionProps {
  diapos?: Diapositive[]; // Rendre optionnel
}

export default function HeroSection({ diapos = [] }: HeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Transformation sécurisée avec fallback - CORRIGÉE
  const heroSlides = diapos.map(diapo => ({
    image: diapo.image,
    title: diapo.titre,
    highlighted: diapo.text_evidence,
    description: diapo.description,
    button1_text: diapo.button1_text,  // CORRIGÉ
    button2_text: diapo.button2_text,  // CORRIGÉ
  }));
console.log(heroSlides);
  useEffect(() => {
    let slideInterval: NodeJS.Timeout;

    if (isAutoPlaying && heroSlides.length > 1) {
      slideInterval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
      }, 5000);
    }

    return () => {
      if (slideInterval) clearInterval(slideInterval);
    };
  }, [isAutoPlaying, heroSlides.length]);

  const nextSlide = () => {
    if (heroSlides.length <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const prevSlide = () => {
    if (heroSlides.length <= 1) return;
    setCurrentSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToSlide = (index: number) => {
    if (heroSlides.length <= 1) return;
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  // Si pas de slides, ne rien afficher
  if (heroSlides.length === 0) {
    return (
      <section id="accueil" className="pt-24 relative min-h-screen flex items-center justify-center overflow-hidden bg-gray-100">
        <div className="text-center">
          <p className="text-xl text-gray-600">Aucun contenu disponible</p>
        </div>
      </section>
    );
  }

  return (
    <section id="accueil" className="pt-24 relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Carousel Container */}
      <div className="absolute inset-0">
        {heroSlides.map((slide, index) => (
          <img
            key={index}
            src={slide.image}
            alt={`Slide ${index + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/60 to-purple-900/70"></div>
      </div>

      {/* Contenu du Slide Actuel */}
      <HeroContent slide={heroSlides[currentSlide]} />

      {/* Contrôles de Navigation */}
      {heroSlides.length > 1 && (
        <CarouselControls
          currentSlide={currentSlide}
          totalSlides={heroSlides.length}
          onPrev={prevSlide}
          onNext={nextSlide}
          onGoToSlide={goToSlide}
        />
      )}

      <HeroStyles />
    </section>
  );
}

// Composant HeroContent avec typage correct - CORRIGÉ
function HeroContent({ slide }: { slide: any }) {
  return (
    <div className="container mx-auto px-6 py-24 relative z-10">
      <div className="max-w-4xl mx-auto text-center text-white">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-fade-in">
          {slide.title}{' '}  {/* CORRIGÉ */}
          <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
            {slide.highlighted}
          </span>
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed animate-fade-in-up">
          {slide.description}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up">
          <a
            href="#"
            className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-3"
          >
            <span>📋</span>
            <span>{slide.button1_text}</span>  {/* CORRIGÉ */}
          </a>
          <a
            href="#"
            className="border-2 border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-3"
          >
            <span>{slide.button2_text}</span>  {/* CORRIGÉ */}
          </a>
        </div>
      </div>
    </div>
  );
}

// Les composants CarouselControls et HeroStyles restent identiques
function CarouselControls({
  currentSlide,
  totalSlides,
  onPrev,
  onNext,
  onGoToSlide
}: {
  currentSlide: number;
  totalSlides: number;
  onPrev: () => void;
  onNext: () => void;
  onGoToSlide: (index: number) => void;
}) {
  return (
    <>
      <button
        onClick={onPrev}
        className="absolute left-4 lg:left-8 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-300 group shadow-2xl"
      >
        <span className="text-2xl transform group-hover:-translate-x-1 transition-transform">‹</span>
      </button>

      <button
        onClick={onNext}
        className="absolute right-4 lg:right-8 top-1/2 transform -translate-y-1/2 z-20 w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-300 group shadow-2xl"
      >
        <span className="text-2xl transform group-hover:translate-x-1 transition-transform">›</span>
      </button>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-3">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <button
            key={index}
            onClick={() => onGoToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'bg-orange-500 scale-125 shadow-lg'
                : 'bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>

      <div className="absolute top-1/2 right-8 transform -translate-y-1/2 z-20 hidden lg:block">
        <div className="text-white text-center bg-black/30 backdrop-blur-sm rounded-lg px-4 py-2 shadow-2xl">
          <span className="text-2xl font-bold">{String(currentSlide + 1).padStart(2, '0')}</span>
          <span className="text-white/60 mx-2">/</span>
          <span className="text-lg text-white/60">{String(totalSlides).padStart(2, '0')}</span>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center shadow-2xl">
          <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
        </div>
      </div>
    </>
  );
}

function HeroStyles() {
  return (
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
    `}</style>
  );
}
