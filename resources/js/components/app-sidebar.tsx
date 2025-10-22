import { Link, usePage } from '@inertiajs/react';
import {
    Home,
    Users,
    Settings,
    Mail,
    Info,
    UserCheck,
    ChevronDown,
    CreditCard,
    Database,
    History,
    Target,
    Image,
    Wrench,
    Users2,
    Crown,
    MapPin,
    GraduationCap,
    DollarSign,
    Video,
    Building,
    HeartHandshake,
    Star,
    Phone,
    Footprints,
    FolderOpen,
    TrendingUp,
    BarChart3,
    FileText,
    Contact,
    Globe
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';

// =============================================================================
// TYPES
// =============================================================================

interface NavItemWithChildren extends NavItem {
    children?: NavItem[];
}

interface NavSection {
    title?: string;
    items: NavItemWithChildren[];
}

// =============================================================================
// CONFIGURATION - RÉORGANISÉE LOGIQUEMENT
// =============================================================================

const NAVIGATION_CONFIG = {
    // SECTION 1: ACCUEIL ET PRÉSENTATION
    presentation: [
        {
            title: 'Accueil',
            href: '/admin/accueil',
            icon: Home,
        },
        {
            title: 'Diaporama',
            href: '/admin/diaporama',
            icon: Image,
        },
        {
            title: 'À propos',
            href: '',
            icon: Building,
            children: [
                { title: 'Présentation', href: '/admin/about', icon: Info },
                { title: 'Histoire', href: '/admin/about/histoire', icon: History },
                { title: 'Missions & Valeurs', href: '/admin/about/missions', icon: Target },
                { title: 'Galleries', href: '/admin/about/galleries', icon: Image },
            ]
        },
    ] as NavItemWithChildren[],

    // SECTION 2: SERVICES ET ÉQUIPEMENTS
    services: [
        {
            title: 'Services',
            href: '/admin/services',
            icon: Wrench,
        },
        {
            title: 'Équipements',
            href: '/admin/equipements',
            icon: Settings,
        },
    ] as NavItemWithChildren[],

    // SECTION 3: RESSOURCES HUMAINES
    rh: [
        {
            title: 'Ressources Humaines',
            href: '',
            icon: Users2,
            children: [
                { title: 'Sites', href: '/admin/sites', icon: MapPin },
                { title: 'Chefs d\'équipe', href: '/admin/chef-equipes', icon: Crown },
                { title: 'Agents par Section', href: '/admin/agent-sections', icon: Users },
                { title: 'Tous les Agents', href: '/admin/agents', icon: UserCheck },
                { title: 'Processus de Recrutement', href: '/admin/process-steps', icon: GraduationCap },
            ]
        },
    ] as NavItemWithChildren[],

    // SECTION 4: COMMERCIAL ET FINANCES
    commercial: [
        {
            title: 'Commercial',
            href: '',
            icon: DollarSign,
            children: [
                { title: 'Clients', href: '/admin/clients', icon: HeartHandshake },
                { title: 'Tarifs & Offres', href: '/admin/pricing-plans', icon: CreditCard },
                { title: 'Contrats', href: '/admin/contrats', icon: FileText },
                { title: 'Agents par Contrat', href: '/admin/agent-contrats', icon: UserCheck },
                { title: 'Paiements', href: '/admin/paiements', icon: CreditCard },
                { title: 'Témoignages', href: '/admin/testimonials', icon: Star },
            ]
        },
       /* {
            title: 'Analyses Financières',
            href: '',
            icon: TrendingUp,
            children: [
                { title: 'Tableau de Bord', href: '/admin/analyses-financieres/dashboard', icon: BarChart3 },
                { title: 'Performance Clients', href: '/admin/analyses-financieres/clients', icon: Users },
                { title: 'Rentabilité par Site', href: '/admin/analyses-financieres/sites', icon: MapPin },
                { title: 'Analyse des Paiements', href: '/admin/analyses-financieres/paiements', icon: CreditCard },
                { title: 'Prévisions', href: '/admin/analyses-financieres/previsions', icon: TrendingUp },
            ]
        }*/,
    ] as NavItemWithChildren[],

    // SECTION 5: MÉDIAS ET COMMUNICATION
    communication: [
        {
            title: 'Médias',
            href: '',
            icon: Video,
            children: [
                { title: 'Vidéos', href: '/admin/video-sections', icon: Video },
            ]
        },
        {
            title: 'Annexes',
            href: '/admin/annexes',
            icon: FolderOpen,
        },
    ] as NavItemWithChildren[],

    // SECTION 6: ADMINISTRATION ET GOUVERNANCE
    administration: [
        {
            title: 'Directions',
            href: '/admin/direction/membres',
            icon: Database,
        },
        {
            title: 'Secrétariat',
            href: '',
            icon: Mail,
            children: [
                { title: 'Membres', href: '/admin/secretariat/membres', icon: Users },
                { title: 'Services', href: '/admin/secretariat/services', icon: Settings },
                { title: 'Informations', href: '/admin/secretariat/informations', icon: Info },
            ]
        },
    ] as NavItemWithChildren[],

    // SECTION 7: CONTACT ET WEB
    contact: [
        {
            title: 'Contact & Site Web',
            href: '',
            icon: Globe,
            children: [
                { title: 'Informations Contact', href: '/admin/contact', icon: Contact },
                { title: 'Footer', href: '/admin/footer', icon: Footprints },
            ]
        },
    ] as NavItemWithChildren[],

    // SECTION UTILISATEUR
    user: [
        {
            title: 'Mon Compte',
            href: '/settings',
            icon: Settings,
        }
    ] as NavItemWithChildren[],
};

const NAV_SECTIONS: NavSection[] = [
    {
        title: 'PRÉSENTATION',
        items: NAVIGATION_CONFIG.presentation
    },
    {
        title: 'SERVICES',
        items: NAVIGATION_CONFIG.services
    },
    {
        title: 'RESSOURCES HUMAINES',
        items: NAVIGATION_CONFIG.rh
    },
    {
        title: 'COMMERCIAL & FINANCES',
        items: NAVIGATION_CONFIG.commercial
    },
    {
        title: 'COMMUNICATION',
        items: NAVIGATION_CONFIG.communication
    },
    {
        title: 'ADMINISTRATION',
        items: NAVIGATION_CONFIG.administration
    },
    {
        title: 'SITE WEB',
        items: NAVIGATION_CONFIG.contact
    },
    {
        title: 'COMPTE',
        items: NAVIGATION_CONFIG.user
    },
];

// =============================================================================
// STYLES
// =============================================================================

const STYLES = {
    sidebar: `
        bg-white dark:bg-gray-900
        border-r border-gray-100 dark:border-gray-800
        shadow-xl shadow-gray-100/50 dark:shadow-gray-900/50
        backdrop-blur-sm
        [&_[data-sidebar=sidebar]]:bg-white/95 dark:[&_[data-sidebar=sidebar]]:bg-gray-900/95
        overflow-hidden
        transition-colors duration-300
    `,
    header: `
        px-6 py-6 border-b border-gray-100/80 dark:border-gray-800/80
        bg-gradient-to-b from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-800/50
    `,
    logoContainer: `
        flex items-center justify-center
        bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800
        dark:from-blue-500 dark:via-blue-600 dark:to-blue-700
        rounded-xl w-12 h-12
        shadow-lg shadow-blue-500/30 dark:shadow-blue-500/20
        ring-2 ring-blue-100 dark:ring-blue-900
        group-hover:shadow-blue-500/40 dark:group-hover:shadow-blue-500/30
        group-hover:scale-105
        transition-all duration-300
    `,
    navItem: {
        base: `
            flex items-center gap-3 px-3 py-2.5
            transition-all duration-300
            rounded-lg
            group
            relative
            overflow-hidden
            border border-transparent
            hover:border-gray-200 dark:hover:border-gray-700
        `,
        active: `
            bg-gradient-to-r from-blue-50 to-blue-50/80
            dark:from-blue-900/30 dark:to-blue-900/20
            text-blue-700 dark:text-blue-300 shadow-sm
        `,
        inactive: `
            text-gray-600 dark:text-gray-400
            hover:bg-gray-50 dark:hover:bg-gray-800
            hover:text-gray-900 dark:hover:text-white
        `,
        icon: {
            base: `
                p-1.5 rounded-lg transition-all duration-300 relative z-10
            `,
            active: `
                bg-blue-100 dark:bg-blue-800/50
                text-blue-600 dark:text-blue-400 shadow-xs
            `,
            inactive: `
                bg-gray-100 dark:bg-gray-800
                text-gray-500 dark:text-gray-500
                group-hover:bg-gray-200 dark:group-hover:bg-gray-700
                group-hover:text-gray-700 dark:group-hover:text-gray-300
            `
        }
    },
    subMenu: {
        item: `
            flex items-center gap-3 px-3 py-2
            transition-all duration-300
            rounded-md text-sm
            group relative overflow-hidden
            border border-transparent
            hover:border-gray-200 dark:hover:border-gray-700
        `,
        active: `
            bg-blue-50 dark:bg-blue-900/30
            text-blue-700 dark:text-blue-300
        `,
        inactive: `
            text-gray-500 dark:text-gray-400
            hover:text-gray-700 dark:hover:text-gray-300
            hover:bg-gray-50 dark:hover:bg-gray-800
        `,
        icon: {
            active: `
                bg-blue-100 dark:bg-blue-800
                text-blue-600 dark:text-blue-400
            `,
            inactive: `
                bg-gray-100 dark:bg-gray-800
                text-gray-500 dark:text-gray-500
                group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30
                group-hover:text-blue-600 dark:group-hover:text-blue-400
            `
        }
    }
};

// =============================================================================
// HOOKS
// =============================================================================

function useNavigationState() {
    const { url } = usePage();
    const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});

    const isItemActive = (item: NavItemWithChildren): boolean => {
        if (item.href && item.href !== '') {
            return url.startsWith(item.href);
        }
        if (item.children) {
            return item.children.some(child => url.startsWith(child.href));
        }
        return false;
    };

    const shouldDropdownBeOpen = (item: NavItemWithChildren): boolean => {
        return item.children ? item.children.some(child => url.startsWith(child.href)) : false;
    };

    const toggleDropdown = (title: string) => {
        setOpenDropdowns(prev => ({
            ...prev,
            [title]: !prev[title]
        }));
    };

    // Ouvrir automatiquement les dropdowns qui contiennent la page active
    useEffect(() => {
        const newOpenDropdowns: Record<string, boolean> = {};

        NAV_SECTIONS.forEach(section => {
            section.items.forEach(item => {
                if (item.children && shouldDropdownBeOpen(item)) {
                    newOpenDropdowns[item.title] = true;
                }
            });
        });

        setOpenDropdowns(newOpenDropdowns);
    }, [url]);

    return {
        url,
        openDropdowns,
        isItemActive,
        toggleDropdown,
        shouldDropdownBeOpen
    };
}

// =============================================================================
// COMPOSANTS INTERNES
// =============================================================================

// Composant Logo
function SidebarLogo() {
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton
                    size="lg"
                    asChild
                    className="bg-transparent hover:bg-transparent p-0 group w-full"
                >
                    <Link href="/admin/accueil" prefetch className="w-full">
                        <div className="flex items-center gap-3 w-full">
                            <div className="relative flex-shrink-0">
                                <div className={STYLES.logoContainer}>
                                    <span className="text-white font-bold text-sm">BMS</span>
                                </div>
                            </div>

                            <div className="flex flex-col flex-1 min-w-0">
                                <span className="font-bold text-gray-900 dark:text-white text-base leading-tight truncate">
                                    Bata Multi Service
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-xs font-medium truncate">
                                    Administration
                                </span>
                            </div>
                        </div>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}

// Composant Icône de navigation
interface NavIconProps {
    icon: React.ComponentType<any>;
    isActive: boolean;
}

function NavIcon({ icon: Icon, isActive }: NavIconProps) {
    return (
        <div className={`
            ${STYLES.navItem.icon.base}
            ${isActive ? STYLES.navItem.icon.active : STYLES.navItem.icon.inactive}
        `}>
            <Icon className="w-4 h-4" />
        </div>
    );
}

// Composant Item de sous-menu
interface SubMenuItemProps {
    item: NavItem;
    isActive: boolean;
}

function SubMenuItem({ item, isActive }: SubMenuItemProps) {
    return (
        <Link
            href={item.href}
            className={`
                ${STYLES.subMenu.item}
                ${isActive ? STYLES.subMenu.active : STYLES.subMenu.inactive}
            `}
        >
            <div className={`absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-400 to-purple-400 transition-opacity duration-300 ${
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}></div>

            <div className={`
                p-1 rounded-md transition-all duration-300 flex-shrink-0
                ${isActive ? STYLES.subMenu.icon.active : STYLES.subMenu.icon.inactive}
            `}>
                {item.icon ? (
                    <item.icon className="w-3.5 h-3.5" />
                ) : (
                    <div className="w-3.5 h-3.5 bg-gray-300 dark:bg-gray-600 rounded-full group-hover:bg-blue-500 transition-colors duration-300"></div>
                )}
            </div>

            <span className="flex-1 font-medium text-xs truncate">
                {item.title}
            </span>
        </Link>
    );
}

// Composant Sous-menu
interface SubMenuProps {
    items: NavItem[];
    currentUrl: string;
}

function SubMenu({ items, currentUrl }: SubMenuProps) {
    return (
        <div className="ml-4 mt-1 space-y-0.5 animate-in fade-in-50 slide-in-from-top-2 duration-300">
            {items.map((child, childIndex) => {
                const isChildActive = currentUrl.startsWith(child.href);
                const childKey = `${child.href}-${childIndex}`;

                return (
                    <SubMenuItem
                        key={childKey}
                        item={child}
                        isActive={isChildActive}
                    />
                );
            })}
        </div>
    );
}

// Composant Item simple (sans enfants)
interface SimpleNavItemProps {
    item: NavItemWithChildren;
    isActive: boolean;
}

function SimpleNavItem({ item, isActive }: SimpleNavItemProps) {
    return (
        <Link
            href={item.href}
            className={`
                ${STYLES.navItem.base}
                ${isActive ? STYLES.navItem.active : STYLES.navItem.inactive}
            `}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 dark:from-blue-400/5"></div>

            <NavIcon
                icon={item.icon}
                isActive={isActive}
            />

            <span className="flex-1 font-semibold text-sm relative z-10 truncate">
                {item.title}
            </span>
        </Link>
    );
}

// Composant Item avec dropdown
interface DropdownNavItemProps {
    item: NavItemWithChildren;
    isActive: boolean;
    isOpen: boolean;
    onToggle: () => void;
}

function DropdownNavItem({ item, isActive, isOpen, onToggle }: DropdownNavItemProps) {
    return (
        <button
            onClick={onToggle}
            className={`
                ${STYLES.navItem.base}
                ${isActive ? STYLES.navItem.active : STYLES.navItem.inactive}
                w-full text-left
            `}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 dark:from-blue-400/5"></div>

            <NavIcon
                icon={item.icon}
                isActive={isActive}
            />

            <span className="flex-1 font-semibold text-sm relative z-10 truncate">
                {item.title}
            </span>

            <div className="flex items-center gap-1.5 relative z-10 flex-shrink-0">
                <ChevronDown
                    className={`w-3.5 h-3.5 text-gray-400 dark:text-gray-500 transition-transform duration-300 flex-shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                />
            </div>
        </button>
    );
}

// Composant Item de navigation
interface NavItemProps {
    item: NavItemWithChildren;
    isActive: boolean;
    openDropdowns: Record<string, boolean>;
    toggleDropdown: (title: string) => void;
    currentUrl: string;
}

function NavItem({ item, isActive, openDropdowns, toggleDropdown, currentUrl }: NavItemProps) {
    const hasChildren = Boolean(item.children);

    return (
        <div className="nav-item group">
            {hasChildren ? (
                <DropdownNavItem
                    item={item}
                    isActive={isActive}
                    isOpen={openDropdowns[item.title]}
                    onToggle={() => toggleDropdown(item.title)}
                />
            ) : (
                <SimpleNavItem
                    item={item}
                    isActive={isActive}
                />
            )}

            {hasChildren && openDropdowns[item.title] && (
                <SubMenu
                    items={item.children!}
                    currentUrl={currentUrl}
                />
            )}
        </div>
    );
}

// Composant NavMain
interface NavMainProps {
    items: NavItemWithChildren[];
    className?: string;
    openDropdowns: Record<string, boolean>;
    toggleDropdown: (title: string) => void;
    currentUrl: string;
    isItemActive: (item: NavItemWithChildren) => boolean;
}

function NavMain({
    items,
    className = '',
    openDropdowns,
    toggleDropdown,
    currentUrl,
    isItemActive
}: NavMainProps) {
    return (
        <nav className={`space-y-1 ${className}`}>
            {items.map((item, index) => {
                const isActive = isItemActive(item);
                const itemKey = `${item.title}-${index}`;

                return (
                    <NavItem
                        key={itemKey}
                        item={item}
                        isActive={isActive}
                        openDropdowns={openDropdowns}
                        toggleDropdown={toggleDropdown}
                        currentUrl={currentUrl}
                    />
                );
            })}
        </nav>
    );
}

// Composant Section de navigation
interface NavSectionProps {
    section: NavSection;
    openDropdowns: Record<string, boolean>;
    toggleDropdown: (title: string) => void;
    currentUrl: string;
    isItemActive: (item: NavItemWithChildren) => boolean;
}

function NavSection({ section, openDropdowns, toggleDropdown, currentUrl, isItemActive }: NavSectionProps) {
    return (
        <div className="space-y-1">
            {section.title && (
                <div className="px-3 mb-2">
                    <span className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-widest">
                        {section.title}
                    </span>
                </div>
            )}

            <NavMain
                items={section.items}
                openDropdowns={openDropdowns}
                toggleDropdown={toggleDropdown}
                currentUrl={currentUrl}
                isItemActive={isItemActive}
            />
        </div>
    );
}

// =============================================================================
// COMPOSANT PRINCIPAL
// =============================================================================

export function AppSidebar() {
    const navigationState = useNavigationState();

    return (
        <Sidebar
            collapsible="icon"
            className={STYLES.sidebar}
        >
            {/* Header */}
            <SidebarHeader className={STYLES.header}>
                <SidebarLogo />
            </SidebarHeader>

            {/* Contenu principal */}
            <SidebarContent className="px-3 py-6 space-y-6 overflow-y-auto overflow-x-hidden">
                {NAV_SECTIONS.map((section, index) => (
                    <NavSection
                        key={section.title || `section-${index}`}
                        section={section}
                        openDropdowns={navigationState.openDropdowns}
                        toggleDropdown={navigationState.toggleDropdown}
                        currentUrl={navigationState.url}
                        isItemActive={navigationState.isItemActive}
                    />
                ))}
            </SidebarContent>
        </Sidebar>
    );
}
