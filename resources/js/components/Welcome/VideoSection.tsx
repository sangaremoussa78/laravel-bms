import { useState, useEffect, useRef } from "react";

// Type TypeScript basé sur votre modèle VideoSection
interface VideoSectionData {
    id: number;
    titre_principal: string;
    sous_titre: string;
    description: string;
    video_url: string;
    poster_url: string;
    statistique_entreprises: string;
    lecture_automatique: boolean;
    son_par_defaut: boolean;
}

interface VideoSectionProps {
    videoData?: VideoSectionData;
}

export default function VideoSection({ videoData }: VideoSectionProps) {
    const [isMuted, setIsMuted] = useState(true);
    const [videoError, setVideoError] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showControls, setShowControls] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    const toggleMute = () => {
        setIsMuted(!isMuted);
    };

    const togglePlay = async () => {
        if (!videoRef.current) return;

        try {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                await videoRef.current.play();
                setIsPlaying(true);
            }
        } catch (error) {
            console.error("Erreur lors de la lecture:", error);
        }
    };

    useEffect(() => {
        setVideoError(false);
        setIsLoading(true);
        setIsPlaying(false);
        setIsMuted(true);
    }, [videoData]);

    useEffect(() => {
        const videoElement = videoRef.current;
        if (!videoElement || !videoData?.video_url || videoError) return;

        const handleCanPlay = () => {
            setIsLoading(false);
            const playVideo = async () => {
                try {
                    videoElement.muted = true;
                    await videoElement.play();
                    setIsPlaying(true);
                } catch (error) {
                    console.log("Autoplay bloqué");
                    setIsPlaying(false);
                    setTimeout(async () => {
                        try {
                            videoElement.muted = true;
                            await videoElement.play();
                            setIsPlaying(true);
                        } catch (retryError) {
                            console.error("Échec de la lecture après réessai:", retryError);
                        }
                    }, 1000);
                }
            };
            playVideo();
        };

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleWaiting = () => setIsLoading(true);
        const handleCanPlayThrough = () => setIsLoading(false);

        videoElement.addEventListener('canplay', handleCanPlay);
        videoElement.addEventListener('play', handlePlay);
        videoElement.addEventListener('pause', handlePause);
        videoElement.addEventListener('waiting', handleWaiting);
        videoElement.addEventListener('canplaythrough', handleCanPlayThrough);

        videoElement.muted = true;

        return () => {
            videoElement.removeEventListener('canplay', handleCanPlay);
            videoElement.removeEventListener('play', handlePlay);
            videoElement.removeEventListener('pause', handlePause);
            videoElement.removeEventListener('waiting', handleWaiting);
            videoElement.removeEventListener('canplaythrough', handleCanPlayThrough);
        };
    }, [videoData, videoError]);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.muted = isMuted;
        }
    }, [isMuted]);

    const handleVideoError = () => {
        setVideoError(true);
        setIsLoading(false);
    };

    const handleVideoLoad = () => {
        setVideoError(false);
    };

    if (!videoData) {
        return (
            <section className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 relative overflow-hidden flex items-center justify-center">
                <div className="text-center text-white">
                    <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mb-4 mx-auto"></div>
                    <p>Chargement de l'expérience immersive...</p>
                </div>
            </section>
        );
    }

    return (
        <section
            className="relative w-full h-screen  overflow-hidden group  p-2"
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => setShowControls(false)}
        >
            {/* Effets de lumière ambiante */}
            <div className="absolute inset-0">
                {/* Lumières colorées animées */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse-slow"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse-slower"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-2xl animate-float"></div>

                {/* Grille futuriste subtile */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]"></div>

                {/* Particules flottantes */}
                <div className="absolute inset-0">
                    {[...Array(15)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-1 h-1 bg-white/20 rounded-full animate-twinkle"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 5}s`,
                                animationDuration: `${3 + Math.random() * 7}s`
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Conteneur vidéo principal avec cadre élégant */}
            <div className="relative w-full h-full">
                {/* Cadre lumineux animé */}
                <div className="absolute -inset-4 bg-gradient-to-r from-purple-600/20 via-transparent to-blue-600/20 rounded-2xl blur-xl opacity-60 group-hover:opacity-80 transition-all duration-1000 animate-border-pulse"></div>

                {/* Conteneur vidéo avec effet verre */}
                <div className="relative w-full h-full bg-black/40 backdrop-blur-sm  overflow-hidden border border-white/10 shadow-2xl">
                    {videoData.video_url && !videoError ? (
                        <>
                            <video
                                ref={videoRef}
                                className="w-full h-full object-fit transform group-hover:scale-105 transition-transform duration-700"
                                muted={true}
                                loop
                                playsInline
                                preload="auto"
                                autoPlay
                                poster={videoData.poster_url || undefined}
                                onError={handleVideoError}
                                onLoadedData={handleVideoLoad}
                                controls={false}
                            >
                                <source src={videoData.video_url} type="video/mp4" />
                                Votre navigateur ne supporte pas la lecture de vidéos.
                            </video>

                            {/* Overlay de chargement luxueux */}
                            {isLoading && (
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-lg flex items-center justify-center z-20">
                                    <div className="text-center">
                                        <div className="relative mb-8">
                                            <div className="w-20 h-20 border-4 border-white/30 rounded-full"></div>
                                            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-transparent border-t-white rounded-full animate-spin"></div>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="w-3 h-3 bg-white rounded-full animate-ping"></div>
                                            </div>
                                        </div>
                                        <p className="text-white text-lg font-light tracking-widest">CHARGEMENT DE L'EXPÉRIENCE</p>
                                        <p className="text-white/60 text-sm mt-2">Préparation de la magie...</p>
                                    </div>
                                </div>
                            )}

                            {/* Overlay de contrôle élégant */}
                            <div className={`absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent transition-all duration-500 ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0'}`}></div>

                            {/* Bouton de lecture/pause luxueux */}
                            {!isPlaying && (
                                <button
                                    onClick={togglePlay}
                                    className="absolute inset-0 flex items-center justify-center z-10 group/play"
                                >
                                    <div className="relative">
                                        {/* Effet de halo */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur-3xl opacity-40 animate-ping-slow"></div>
                                        <div className="absolute inset-4 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full blur-2xl opacity-30 group-hover/play:opacity-50 transition-opacity duration-500"></div>

                                        {/* Bouton principal */}
                                        <div className="relative bg-white/10 backdrop-blur-xl rounded-full p-12 border border-white/20 shadow-2xl transform transition-all duration-700 group-hover/play:scale-110 group-hover/play:bg-white/20">
                                            <div className="relative">
                                                <svg
                                                    className="w-24 h-24 text-white drop-shadow-2xl transform group-hover/play:scale-110 transition-transform duration-300"
                                                    fill="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path d="M8 5v14l11-7z"/>
                                                </svg>
                                                {/* Effet de brillance */}
                                                <div className="absolute top-2 left-2 w-6 h-6 bg-white/30 rounded-full blur-sm"></div>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            )}

                            {/* Contrôles futuristes */}
                            <div className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white/10 backdrop-blur-xl rounded-2xl px-8 py-4 flex items-center space-x-8 z-30 border border-white/20 shadow-2xl transition-all duration-500 ${showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                                {/* Bouton lecture/pause */}
                                <button
                                    onClick={togglePlay}
                                    className="text-white hover:text-purple-200 transition-all duration-300 transform hover:scale-110 group/btn"
                                    title={isPlaying ? "Pause" : "Lecture"}
                                >
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-white/20 rounded-full blur-md group-hover/btn:bg-purple-500/30 transition-all duration-300"></div>
                                        <div className="relative w-12 h-12 bg-white/10 rounded-full flex items-center justify-center border border-white/30 group-hover/btn:border-purple-300 transition-all duration-300">
                                            {isPlaying ? (
                                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M6 4h4v16H6zM14 4h4v16h-4z"/>
                                                </svg>
                                            ) : (
                                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M8 5v14l11-7z"/>
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                </button>

                                {/* Bouton son élégant */}
                                <button
                                    onClick={toggleMute}
                                    className="text-white hover:text-blue-200 transition-all duration-300 transform hover:scale-105 group/btn"
                                    title={isMuted ? "Activer le son" : "Couper le son"}
                                >
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-white/20 rounded-full blur-md group-hover/btn:bg-blue-500/30 transition-all duration-300"></div>
                                        <div className="relative w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/30 group-hover/btn:border-blue-300 transition-all duration-300">
                                            {isMuted ? (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                                                </svg>
                                            ) : (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.536 8.464a5 5 0 010 7.072M12 6a9 9 0 010 12m-4.5-9.5L12 3v18l-4.5-4.5H4a1 1 0 01-1-1v-7a1 1 0 011-1h3.5z" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                </button>

                                {/* Indicateur de statut premium */}
                                <div className="flex items-center space-x-3 text-white">
                                    <div className="relative">
                                        <span className={`w-3 h-3 rounded-full ${isPlaying ? 'bg-gradient-to-r from-green-400 to-cyan-400 animate-pulse' : 'bg-gradient-to-r from-yellow-400 to-orange-400'} shadow-lg`}></span>
                                        <span className="absolute inset-0 w-3 h-3 rounded-full bg-white/40 animate-ping"></span>
                                    </div>
                                    <span className="text-sm font-light tracking-wider">
                                        {isPlaying ? 'LECTURE EN COURS' : 'EN PAUSE'}
                                    </span>
                                </div>
                            </div>

                            {/* Badge autoplay élégant */}
                            {isPlaying && (
                                <div className="absolute top-6 left-6 bg-gradient-to-r from-purple-500/90 to-blue-500/90 text-white px-4 py-2 rounded-full text-sm font-light tracking-wider backdrop-blur-xl z-20 flex items-center space-x-2 border border-white/20 shadow-lg">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                    <span>LECTURE AUTOMATIQUE</span>
                                </div>
                            )}

                            {/* Titre flottant élégant */}
                            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20">
                                <h1 className="text-white text-2xl font-light tracking-widest opacity-80">
                                    {videoData.titre_principal || "EXPÉRIENCE IMMERSIVE"}
                                </h1>
                            </div>
                        </>
                    ) : (
                        // Fallback premium
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-blue-900 flex items-center justify-center">
                            <div className="text-center text-white p-12">
                                <div className="text-8xl mb-6 opacity-60">✨</div>
                                <h3 className="text-2xl font-light tracking-widest mb-4">EXPÉRIENCE EN PRÉPARATION</h3>
                                <p className="text-white/60 text-lg max-w-md mx-auto leading-relaxed">
                                    Notre démonstration exclusive sera bientôt disponible pour vous émerveiller
                                </p>
                                <div className="mt-8 w-32 h-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full mx-auto"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Animation CSS avancée */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-10px) rotate(180deg); }
                }
                @keyframes twinkle {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.2); }
                }
                @keyframes pulse-slow {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.1); }
                }
                @keyframes pulse-slower {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 0.4; transform: scale(1.05); }
                }
                @keyframes border-pulse {
                    0%, 100% { opacity: 0.4; }
                    50% { opacity: 0.8; }
                }
                @keyframes ping-slow {
                    0% { transform: scale(1); opacity: 0.8; }
                    75%, 100% { transform: scale(2); opacity: 0; }
                }
                .animate-float { animation: float 6s ease-in-out infinite; }
                .animate-twinkle { animation: twinkle 4s ease-in-out infinite; }
                .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
                .animate-pulse-slower { animation: pulse-slower 12s ease-in-out infinite; }
                .animate-border-pulse { animation: border-pulse 3s ease-in-out infinite; }
                .animate-ping-slow { animation: ping-slow 2s ease-in-out infinite; }
            `}</style>
        </section>
    );
}
