export default function SectionHeader({
    title,
    description,
    titleGradient = "from-blue-600 via-purple-600 to-indigo-600"
}: {
    title: string;
    description: string;
    titleGradient?: string;
}) {
    return (
        <div className="text-center mb-20 relative">
            {/* Éléments décoratifs subtils */}
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent rounded-full"></div>

            {/* Titre principal avec effet sophistiqué */}
            <div className="relative inline-block mb-8">
                <h2 className="text-5xl md:text-7xl font-bold text-slate-900 mb-4 tracking-tight leading-tight">
                    {title.split(' ').map((word, index, array) => (
                        <span
                            key={index}
                            className={`inline-block transition-all duration-500 hover:scale-110 hover:translate-y-1 ${
                                index === array.length - 1
                                    ? `bg-gradient-to-r ${titleGradient} bg-clip-text text-transparent relative`
                                    : 'text-slate-800'
                            }`}
                        >
                            {word}
                            {index < array.length - 1 && '\u00A0'}
                        </span>
                    ))}
                </h2>

                {/* Ligne décorative sous le titre */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-0.5 bg-gradient-to-r from-blue-400/0 via-blue-400/60 to-blue-400/0 rounded-full"></div>
            </div>

            {/* Description élégante */}
            <div className="relative">
                <p className="text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto leading-relaxed font-light tracking-wide">
                    {description}
                </p>

                {/* Effet de brillance au survol */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500 rounded-lg pointer-events-none"></div>
            </div>

            {/* Ornements décoratifs */}
            <div className="flex justify-center items-center space-x-4 mt-8">
                <div className="w-3 h-3 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-60 animate-pulse"></div>
                <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full opacity-40"></div>
                <div className="w-1 h-1 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full opacity-30"></div>
            </div>
        </div>
    );
}
