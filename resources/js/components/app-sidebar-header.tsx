import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Bell, Search, ChevronDown, User, Settings, LogOut, HelpCircle, CreditCard, Moon, Sun } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react'; // Import d'Inertia

interface AppSidebarHeaderProps {
    breadcrumbs?: BreadcrumbItemType[];
    showHomeIcon?: boolean;
    showActions?: boolean;
}

export function AppSidebarHeader({ 
    breadcrumbs = [], 
    showHomeIcon = true,
    showActions = true
}: AppSidebarHeaderProps) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
        const html = document.documentElement;
        if (!isDarkMode) {
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            html.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    // Vérifier le thème au chargement
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    // Fonction de déconnexion
    const handleLogout = (e: React.MouseEvent) => {
        e.preventDefault();
        router.post('/logout'); // Utilise la méthode POST pour la déconnexion
    };

    const menuItems = [
        { icon: User, label: 'Mon profil', href: '/profile' },
        { icon: CreditCard, label: 'Abonnement', href: '/billing' },
        { icon: Settings, label: 'Paramètres', href: '/settings' },
        { icon: HelpCircle, label: 'Centre d\'aide', href: '/help' },
        { type: 'separator' },
        { 
            icon: LogOut, 
            label: 'Déconnexion', 
            href: '#', 
            isDanger: true,
            onClick: handleLogout // Ajout de l'handler de déconnexion
        },
    ];

    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6 transition-all duration-300 ease-in-out group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-6 shadow-sm dark:bg-gray-900 dark:border-gray-700">
            {/* Section gauche : Navigation */}
            <div className="flex items-center gap-4">
                <SidebarTrigger className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 rounded-lg p-2 -ml-2 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800" />
                <div className="h-6 w-px bg-gray-300 hidden sm:block dark:bg-gray-600" aria-hidden="true" />
                <Breadcrumbs breadcrumbs={breadcrumbs} showHome={showHomeIcon} />
            </div>

            {/* Section droite : Actions */}
            {showActions && (
                <div className="flex items-center gap-2">
                    {/* Bouton de thème avec animation */}
                    <button 
                        onClick={toggleTheme}
                        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 group"
                        aria-label={isDarkMode ? "Activer le mode clair" : "Activer le mode sombre"}
                    >
                        <div className="relative w-5 h-5">
                            <Sun 
                                size={18} 
                                className={`absolute inset-0 transition-all duration-300 ${
                                    isDarkMode 
                                        ? 'rotate-0 opacity-100 scale-100 text-yellow-500' 
                                        : 'rotate-90 opacity-0 scale-50'
                                }`} 
                            />
                            <Moon 
                                size={18} 
                                className={`absolute inset-0 transition-all duration-300 ${
                                    isDarkMode 
                                        ? '-rotate-90 opacity-0 scale-50' 
                                        : 'rotate-0 opacity-100 scale-100'
                                }`} 
                            />
                        </div>
                    </button>
                    
                    {/* Dropdown utilisateur */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-2 px-2 py-1 rounded-lg border border-transparent hover:border-gray-200 hover:bg-gray-50 transition-all duration-200 group dark:hover:border-gray-600 dark:hover:bg-gray-800"
                        >
                            <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium shadow-sm group-hover:shadow-md transition-shadow">
                                U
                            </div>
                            <div className="hidden md:flex items-center gap-1">
                                <span className="text-sm text-gray-700 font-medium dark:text-gray-300">Utilisateur</span>
                                <ChevronDown 
                                    size={16} 
                                    className={`text-gray-400 transition-transform duration-200 ${
                                        isDropdownOpen ? 'rotate-180' : ''
                                    } dark:text-gray-500`} 
                                />
                            </div>
                        </button>

                        {/* Dropdown menu */}
                        <div className={`
                            absolute right-0 top-12 mt-1 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden
                            transition-all duration-200 ease-out z-50 dark:bg-gray-800 dark:border-gray-700
                            ${isDropdownOpen 
                                ? 'opacity-100 translate-y-0 visible' 
                                : 'opacity-0 -translate-y-2 invisible'
                            }
                        `}>
                            <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 dark:from-gray-700 dark:to-gray-800 dark:border-gray-600">
                                <p className="font-semibold text-gray-900 text-sm dark:text-white">Utilisateur Test</p>
                                <p className="text-gray-500 text-sm mt-1 dark:text-gray-400">Administrateur</p>
                            </div>

                            <div className="p-2">
                                {menuItems.map((item, index) => {
                                    if (item.type === 'separator') {
                                        return <div key={index} className="h-px bg-gray-200 my-2 dark:bg-gray-600" />;
                                    }
                                    
                                    const Icon = item.icon!;
                                    
                                    // Pour la déconnexion, on utilise un bouton avec l'handler
                                    if (item.onClick) {
                                        return (
                                            <button
                                                key={index}
                                                onClick={item.onClick}
                                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 w-full text-left ${
                                                    item.isDanger 
                                                        ? 'text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300' 
                                                        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700 dark:text-gray-300 dark:hover:bg-blue-900/20 dark:hover:text-blue-300'
                                                }`}
                                            >
                                                <Icon size={17} className="flex-shrink-0" />
                                                <span className="font-medium">{item.label}</span>
                                            </button>
                                        );
                                    }
                                    
                                    // Pour les autres liens normaux
                                    return (
                                        <a
                                            key={index}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                                                item.isDanger 
                                                    ? 'text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300' 
                                                    : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700 dark:text-gray-300 dark:hover:bg-blue-900/20 dark:hover:text-blue-300'
                                            }`}
                                            onClick={() => setIsDropdownOpen(false)}
                                        >
                                            <Icon size={17} className="flex-shrink-0" />
                                            <span className="font-medium">{item.label}</span>
                                        </a>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}