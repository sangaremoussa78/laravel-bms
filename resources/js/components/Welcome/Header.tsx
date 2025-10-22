import { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';

export default function Header() {
    const { auth } = usePage<SharedData>().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [currentText, setCurrentText] = useState(0);
    const [isTeamsDropdownOpen, setIsTeamsDropdownOpen] = useState(false);

    const dynamicTexts = [
        "Sécurité & Gardiennage",
        "Protection 24h/24",
        "Surveillance Intelligente",
        "Experts Certifiés"
    ];

    useEffect(() => {
        const textInterval = setInterval(() => {
            setCurrentText((prev) => (prev + 1) % dynamicTexts.length);
        }, 3000);

        return () => clearInterval(textInterval);
    }, []);

    const navigationItems = [
        { name: 'Accueil', path: '/', active: true },
        {
            name: 'Équipes',
            path: '#',
            active: false,
            dropdown: true,
            items: [
                { name: 'Directions', path: '/directions' },
                { name: 'Secretariat', path: '/secretariat' }
            ]
        },
        { name: 'Services', path: '/#services', active: false },
        { name: 'A Propos', path: '/#a-propos', active: false },
        { name: 'Clients', path: '/client/login', active: false },
        { name: 'Contact', path: '/#contact', active: false }
    ];

    return (
        <header className="fixed top-0 w-full bg-white/98 backdrop-blur-2xl z-50 shadow-2xl border-b border-gray-200/60">
            <div className="container mx-auto px-6 py-4">
                <nav className="flex items-center justify-between">
                    {/* Logo */}
                    <LogoSection currentText={currentText} dynamicTexts={dynamicTexts} />

                    {/* Navigation Desktop */}
                    <DesktopNavigation
                        navigationItems={navigationItems}
                        isTeamsDropdownOpen={isTeamsDropdownOpen}
                        setIsTeamsDropdownOpen={setIsTeamsDropdownOpen}
                    />

                    {/* Séparateur */}
                    <div className="w-px h-8 bg-gray-300"></div>

                    {/* Section droite avec drapeau et auth */}
                    <div className="hidden lg:flex items-center space-x-6">
                        <MaliFlag />
                    </div>

                    {/* Menu Mobile */}
                    <MobileMenuButton isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
                </nav>

                {/* Menu Mobile Dropdown */}
                <MobileMenuDropdown
                    isMenuOpen={isMenuOpen}
                    setIsMenuOpen={setIsMenuOpen}
                    navigationItems={navigationItems}
                />
            </div>
        </header>
    );
}

// Sous-composants du Header
function LogoSection({ currentText, dynamicTexts }: { currentText: number; dynamicTexts: string[] }) {
    return (
        <a href="/" className="flex items-center group cursor-pointer transition-all duration-500 hover:scale-105">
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
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent tracking-tight">
                    Bata Multi Service
                </h3>
                <div className="h-6 overflow-hidden">
                    <p className="text-xs text-gray-600 font-medium transition-transform duration-500 transform -translate-y-0 italic">
                        {dynamicTexts[currentText]}
                    </p>
                </div>
            </div>
        </a>
    );
}

function DesktopNavigation({
    navigationItems,
    isTeamsDropdownOpen,
    setIsTeamsDropdownOpen
}: {
    navigationItems: any[];
    isTeamsDropdownOpen: boolean;
    setIsTeamsDropdownOpen: (value: boolean) => void;
}) {
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Fermer le dropdown quand on clique en dehors
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsTeamsDropdownOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [setIsTeamsDropdownOpen]);

    return (
        <div className="hidden lg:flex items-center space-x-8">
            {navigationItems.map((item) => {
                if (item.dropdown) {
                    return (
                        <div
                            key={item.name}
                            className="relative"
                            ref={dropdownRef}
                            onMouseEnter={() => setIsTeamsDropdownOpen(true)}
                            onMouseLeave={() => setIsTeamsDropdownOpen(false)}
                        >
                            <button
                                className={`relative font-semibold text-lg tracking-wide transition-all duration-500 group py-3 px-4 rounded-2xl flex items-center space-x-1 ${
                                    isTeamsDropdownOpen
                                        ? 'text-blue-700 bg-blue-50/80 shadow-lg'
                                        : 'text-gray-800 hover:text-blue-700'
                                }`}
                            >
                                <span>{item.name}</span>
                                <svg
                                    className={`w-4 h-4 transition-transform duration-300 ${
                                        isTeamsDropdownOpen ? 'rotate-180' : ''
                                    }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {/* Dropdown Menu */}
                            {isTeamsDropdownOpen && (
                                <div
                                    className="absolute top-full left-0 mt-1 w-56 bg-white/98 backdrop-blur-2xl rounded-2xl shadow-2xl border border-gray-200/60 animate-fadeIn overflow-hidden"
                                    onMouseEnter={() => setIsTeamsDropdownOpen(true)}
                                    onMouseLeave={() => setIsTeamsDropdownOpen(false)}
                                >
                                    <div className="py-2">
                                        <div className="px-4 py-3 border-b border-gray-100">
                                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Équipes</h3>
                                        </div>
                                        {item.items.map((dropdownItem: any) => {
                                            const isActive = window.location.pathname === dropdownItem.path;
                                            return (
                                                <a
                                                    key={dropdownItem.name}
                                                    href={dropdownItem.path}
                                                    className={`block px-4 py-3 transition-all duration-300 group/item border-b border-gray-100 last:border-b-0 ${
                                                        isActive
                                                            ? 'text-blue-700 bg-blue-50/80'
                                                            : 'text-gray-800 hover:text-blue-700 hover:bg-blue-50/80'
                                                    }`}
                                                    onClick={() => setIsTeamsDropdownOpen(false)}
                                                >
                                                    <div className="flex items-center space-x-3">
                                                        <div className={`w-1.5 h-1.5 rounded-full ${
                                                            isActive
                                                                ? 'bg-blue-600'
                                                                : 'bg-blue-600 opacity-0 group-hover/item:opacity-100'
                                                        } transition-opacity duration-300`}></div>
                                                        <span className="font-medium">{dropdownItem.name}</span>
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

                            {/* Indicateur actif */}
                            {isTeamsDropdownOpen && (
                                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"></div>
                            )}

                            {!isTeamsDropdownOpen && (
                                <>
                                    <span className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:w-full transition-all duration-700 rounded-full"></span>
                                    <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-blue-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                                    <div className="absolute -inset-2 bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                                </>
                            )}
                        </div>
                    );
                }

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
    );
}

function MaliFlag() {
    return (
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
    );
}

function MobileMenuButton({ isMenuOpen, setIsMenuOpen }: { isMenuOpen: boolean; setIsMenuOpen: (value: boolean) => void }) {
    return (
        <button
            className="lg:hidden flex flex-col space-y-1.5 p-3 bg-gray-100/80 rounded-2xl hover:bg-blue-100 transition-all duration-500 group"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
            <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-500 ${isMenuOpen ? 'rotate-45 translate-y-2 bg-blue-600' : 'group-hover:bg-blue-600'}`}></span>
            <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-300 ${isMenuOpen ? 'opacity-0' : 'group-hover:bg-blue-600'}`}></span>
            <span className={`w-6 h-0.5 bg-gray-700 transition-all duration-500 ${isMenuOpen ? '-rotate-45 -translate-y-2 bg-blue-600' : 'group-hover:bg-blue-600'}`}></span>
        </button>
    );
}

function MobileMenuDropdown({ isMenuOpen, setIsMenuOpen, navigationItems }: {
    isMenuOpen: boolean;
    setIsMenuOpen: (value: boolean) => void;
    navigationItems: any[];
}) {
    const [expandedDropdown, setExpandedDropdown] = useState<string | null>(null);

    if (!isMenuOpen) return null;

    return (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white/98 backdrop-blur-2xl border-t border-gray-200/60 shadow-3xl animate-fadeIn">
            <div className="container mx-auto px-6 py-8 space-y-1">
                {navigationItems.map((item) => {
                    if (item.dropdown) {
                        const isExpanded = expandedDropdown === item.name;

                        return (
                            <div key={item.name} className="border-b border-gray-100">
                                <button
                                    className={`w-full text-left py-4 px-6 font-semibold text-lg transition-all duration-500 rounded-xl group flex items-center justify-between ${
                                        isExpanded
                                            ? 'text-blue-700 bg-blue-50/80 shadow-md'
                                            : 'text-gray-800 hover:text-blue-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50'
                                    }`}
                                    onClick={() => setExpandedDropdown(isExpanded ? null : item.name)}
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-2 h-2 rounded-full ${
                                            isExpanded ? 'bg-blue-600' : 'bg-blue-600 opacity-0 group-hover:opacity-100'
                                        } transition-opacity duration-300`}></div>
                                        <span>{item.name}</span>
                                    </div>
                                    <svg
                                        className={`w-4 h-4 transition-transform duration-300 ${
                                            isExpanded ? 'rotate-180' : ''
                                        }`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>

                                {isExpanded && (
                                    <div className="pl-8 pr-4 pb-2 space-y-1 animate-fadeIn">
                                        <div className="px-2 py-3 border-b border-gray-100">
                                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Équipes</h3>
                                        </div>
                                        {item.items.map((dropdownItem: any) => {
                                            const isActive = window.location.pathname === dropdownItem.path;
                                            return (
                                                <a
                                                    key={dropdownItem.name}
                                                    href={dropdownItem.path}
                                                    className={`block py-3 px-4 transition-all duration-300 rounded-lg group/item ${
                                                        isActive
                                                            ? 'text-blue-700 bg-blue-50/80'
                                                            : 'text-gray-800 hover:text-blue-700 hover:bg-blue-50/80'
                                                    }`}
                                                    onClick={() => setIsMenuOpen(false)}
                                                >
                                                    <div className="flex items-center space-x-3">
                                                        <div className={`w-1.5 h-1.5 bg-blue-600 rounded-full ${
                                                            isActive ? 'opacity-100' : 'opacity-0 group-hover/item:opacity-100'
                                                        } transition-opacity duration-300`}></div>
                                                        <span className="font-medium">{dropdownItem.name}</span>
                                                        {isActive && (
                                                            <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                                                        )}
                                                    </div>
                                                </a>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    }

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

                {/* Drapeau Mali version mobile */}
                <div className="flex justify-center mb-4">
                    <MaliFlag />
                </div>
            </div>
        </div>
    );
}
