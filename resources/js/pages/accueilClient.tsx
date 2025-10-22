import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

import {
    Shield,
    User,
    Building,
    Calendar,
    BarChart3,
    History,
    Home, Settings,
    MessageSquare,
    CreditCard,
    PlusCircle,
    Plus, Send, X,
    LogOut,
    Star, TrendingUp,
    DollarSign,
    ChevronDown,
    HelpCircle,
    Mail,
    Phone,
    MapPin,
    ArrowRightLeft, FileText, Smartphone,
    Users, ListTodo,
    Menu,
    X as CloseIcon
} from 'lucide-react';
import Swal from 'sweetalert2';

import Header from '@/components/Welcome/Header';
import Footer from '@/components/Welcome/Footer';

interface Client {
    id: number;
    nom: string;
    titre: string;
    entreprise: string;
    secteur: string;
    username: string;
}

interface Site {
    id: number;
    nom: string;
    etat: string;
    nombre_agents: number;
    montant_total: number;
}

interface PaiementAnnee {
    totalPaye: number;
    montantAnnuel: number;
    resteAPayer: number;
    paiements: Array<{
        id: number;
        date_paiement: string;
        montant: number;
        type_paiement: string;
        mode_paiement: string;
        statut: string;
        agent_nom: string;
    }>;
}

interface Agent {
    id: number;
    nom_complet: string;
    specialite: string;
    telephone: string;
}

interface ServiceDemande {
    id: number;
    type: string;
    description: string;
    statut: string;
    site_id?: number;
}

interface SituationMensuelle {
    mois: number;
    mois_nom: string;
    annee: number;
    montant_mensuel: number;
    montant_paye: number;
    reste_a_payer: number;
    statut: string;
    pourcentage_paye: number;
    est_mois_courant: boolean;
}

interface AgentAvecPaiements {
    agent: Agent;
    montant_mensuel: number;
    total_paye_ce_mois: number;
    reste_a_payer_ce_mois: number;
    pourcentage_paye_ce_mois: number;
    statut_paiement_mensuel: string;
    total_paye_annee: number;
    total_attendu_annee: number;
    total_restant_annee: number;
    pourcentage_paye_annee: number;
    situation_mensuelle: SituationMensuelle[];
    contrat_numero: string;
}

interface PaiementsAgentData {
    success: boolean;
    agent: {
        id: number;
        nom_complet: string;
        specialite: string;
    };
    totalPayeCeMois: number;
    totalPayeGlobal: number;
    montantMensuel: number;
    resteAPayerCeMois: number;
    pourcentagePayeCeMois: number;
    moisActuel: string;
    situation_annuelle: {
        total_paye_annee: number;
        total_attendu_annee: number;
        total_restant_annee: number;
        pourcentage_paye_annee: number;
    };
    situation_mensuelle: SituationMensuelle[];
    contrat: {
        numero: string;
        montant_mensuel: number;
    };
    paiements: any[];
}

interface PageProps {
    client: Client;
    sites: Site[];
    agentsAvecPaiements: AgentAvecPaiements[];
    servicesDemandes: ServiceDemande[];
    paiementsAnnee: PaiementAnnee;
}

export default function AccueilClients({
    client,
    sites = [],
    agentsAvecPaiements = [],
    servicesDemandes = [],
    paiementsAnnee
}: PageProps) {
    const [activeSection, setActiveSection] = useState('accueil');
    const [paiementsAgents, setPaiementsAgents] = useState<AgentAvecPaiements[]>([]);
    const [temoignage, setTemoignage] = useState({
        agentId: '',
        rating: 5,
        text: '',
        duree: '',
        resultats: ['']
    });
    const [paiement, setPaiement] = useState({
        agentId: '',
        montant: '',
        typePaiement: 'complet',
        datePaiement: new Date().toISOString().split('T')[0],
        modePaiement: 'virement'
    });
    const [nouveauService, setNouveauService] = useState({
        type: '',
        description: '',
        urgence: 'normal',
        siteId: ''
    });
    const [paiementsAgent, setPaiementsAgent] = useState<PaiementsAgentData | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [nouveauResultat, setNouveauResultat] = useState('');

    // États pour la pagination et responsive
    const [currentPage, setCurrentPage] = useState(1);
    const [agentsPerPage, setAgentsPerPage] = useState(6);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    // Pagination des agents
    const indexOfLastAgent = currentPage * agentsPerPage;
    const indexOfFirstAgent = indexOfLastAgent - agentsPerPage;
    const currentAgents = agentsAvecPaiements.slice(indexOfFirstAgent, indexOfLastAgent);
    const totalPages = Math.ceil(agentsAvecPaiements.length / agentsPerPage);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Déconnexion
    const handleLogout = async () => {
        const result = await Swal.fire({
            title: 'Déconnexion',
            text: 'Êtes-vous sûr de vouloir vous déconnecter ?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Se déconnecter',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            router.post('/client/logout');
        }
    };

    const handleLoadPaiementsAgent = async (agentId: string) => {
        try {
            const response = await fetch(`/client/paiements/agent/${agentId}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors du chargement des paiements');
            }

            if (data.success) {
                setPaiementsAgent(data);
            } else {
                throw new Error(data.error);
            }
        } catch (error: any) {
            console.error('Erreur lors du chargement des paiements:', error);
            Swal.fire({
                title: 'Erreur!',
                text: error.message || 'Impossible de charger les paiements de cet agent',
                icon: 'error',
                timer: 3000
            });
        }
    };

    const handleLoadPaiementsTousAgents = async () => {
        try {
            const response = await fetch('/client/paiements/agents');
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors du chargement des paiements');
            }

            if (data.success) {
                setPaiementsAgents(data.agents);
            } else {
                throw new Error(data.error);
            }
        } catch (error: any) {
            console.error('Erreur lors du chargement des paiements des agents:', error);
        }
    };

    useEffect(() => {
        handleLoadPaiementsTousAgents();
    }, []);

    // Soumettre un paiement
    const handleSubmitPaiement = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            console.log('Données envoyées:', paiement);

            await router.post('/client/paiements', paiement, {
                onSuccess: (page) => {
                    console.log('Réponse succès complète:', page);

                    if (page.props.flash?.success) {
                        Swal.fire({
                            title: 'Succès!',
                            text: page.props.flash.success,
                            icon: 'success',
                            timer: 3000
                        });
                    } else if (page.props.flash?.error) {
                        Swal.fire({
                            title: 'Erreur!',
                            text: page.props.flash.error,
                            icon: 'error',
                            timer: 5000
                        });
                    } else {
                        Swal.fire({
                            title: 'Paiement effectué!',
                            text: 'Votre paiement a été enregistré avec succès',
                            icon: 'success',
                            timer: 3000
                        });
                    }

                    if (paiement.agentId) {
                        handleLoadPaiementsAgent(paiement.agentId);
                        handleLoadPaiementsTousAgents();
                    }

                    setPaiement({
                        agentId: '',
                        montant: '',
                        typePaiement: 'complet',
                        datePaiement: new Date().toISOString().split('T')[0],
                        modePaiement: 'virement'
                    });
                },
                onError: (errors) => {
                    console.error('Erreurs détaillées:', errors);
                    const errorMessage = Object.values(errors).flat().join(', ') || 'Une erreur est survenue lors du paiement';
                    Swal.fire({
                        title: 'Erreur!',
                        text: errorMessage,
                        icon: 'error',
                        timer: 5000
                    });
                }
            });
        } catch (error) {
            console.error('Erreur catch:', error);
            Swal.fire({
                title: 'Erreur!',
                text: 'Une erreur réseau est survenue',
                icon: 'error',
                timer: 5000
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Soumettre un témoignage
    const handleSubmitTemoignage = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await router.post('/client/temoignages', temoignage, {
                onSuccess: () => {
                    Swal.fire({
                        title: 'Succès!',
                        text: 'Votre témoignage a été envoyé à la direction',
                        icon: 'success',
                        timer: 3000
                    });
                    setTemoignage({
                        agentId: '',
                        rating: 5,
                        text: '',
                        duree: '',
                        resultats: ['']
                    });
                },
                onError: (errors) => {
                    Swal.fire({
                        title: 'Erreur!',
                        text: errors.message || 'Une erreur est survenue',
                        icon: 'error',
                        timer: 3000
                    });
                }
            });
        } catch (error) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Une erreur est survenue lors de l\'envoi',
                icon: 'error',
                timer: 3000
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Demander un service
    const handleDemanderService = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await router.post('/client/demandes-service', nouveauService, {
                onSuccess: () => {
                    Swal.fire({
                        title: 'Demande envoyée!',
                        text: 'Votre demande de service a été transmise à la secrétaire',
                        icon: 'success',
                        timer: 3000
                    });
                    setNouveauService({
                        type: '',
                        description: '',
                        urgence: 'normal',
                        siteId: ''
                    });
                },
                onError: (errors) => {
                    const errorMessage = Object.values(errors).flat().join(', ') || 'Une erreur est survenue';
                    Swal.fire({
                        title: 'Erreur!',
                        text: errorMessage,
                        icon: 'error',
                        timer: 5000
                    });
                }
            });
        } catch (error) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Une erreur est survenue',
                icon: 'error',
                timer: 3000
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Ajouter un résultat au témoignage
    const ajouterResultat = () => {
        if (nouveauResultat.trim()) {
            setTemoignage(prev => ({
                ...prev,
                resultats: [...prev.resultats, nouveauResultat.trim()]
            }));
            setNouveauResultat('');
        }
    };

    // Supprimer un résultat
    const supprimerResultat = (index: number) => {
        setTemoignage(prev => ({
            ...prev,
            resultats: prev.resultats.filter((_, i) => i !== index)
        }));
    };

    // Navigation items
    const navigationItems = [
        { id: 'accueil', label: 'Accueil', icon: Home },
        { id: 'temoignages', label: 'Témoignages', icon: MessageSquare },
        { id: 'paiements', label: 'Paiements', icon: CreditCard },
        { id: 'services', label: 'Services', icon: Settings }
    ];

    return (
        <>
            <Head title="Espace Client - Bata Multi Service">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                <Header />
                <section id="equipe" className="mt-30 relative min-h-screen bg-white overflow-hidden">
                    {/* Navigation Client - Version Responsive */}
                    <nav className="bg-white border-b border-gray-200/80 backdrop-blur-sm sticky top-0 z-40">
                        <div className="max-w-7xl mx-auto">
                            <div className="flex items-center justify-between px-4 sm:px-6 py-4">
                                {/* Menu mobile */}
                                <div className="lg:hidden">
                                    <button
                                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                                        className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                                    >
                                        {showMobileMenu ? <CloseIcon size={20} /> : <Menu size={20} />}
                                    </button>
                                </div>

                                {/* Navigation desktop */}
                                <div className="hidden lg:flex items-center space-x-8">
                                    <div className="flex space-x-6 border-l border-gray-200 pl-8">
                                        {navigationItems.map((item) => {
                                            const Icon = item.icon;
                                            const isActive = activeSection === item.id;

                                            return (
                                                <button
                                                    key={item.id}
                                                    onClick={() => setActiveSection(item.id)}
                                                    className={`group flex flex-col items-center space-y-1 px-3 py-2 transition-all duration-200 ${
                                                        isActive
                                                            ? 'text-blue-600'
                                                            : 'text-gray-500 hover:text-gray-700'
                                                    }`}
                                                >
                                                    <Icon className={`h-5 w-5 transition-transform duration-200 ${
                                                        isActive ? 'scale-110' : 'group-hover:scale-105'
                                                    }`} />
                                                    <span className="text-xs font-medium">{item.label}</span>
                                                    {isActive && (
                                                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Profil utilisateur */}
                                <div className="flex items-center space-x-3">
                                    <div className="relative group">
                                        <div className="flex items-center space-x-3 bg-white/80 backdrop-blur-sm rounded-2xl pl-3 pr-2 py-2 shadow-lg border border-gray-200/80 hover:shadow-xl transition-all duration-300 hover:border-blue-200">
                                            <div className="relative">
                                                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                                                    <span className="text-white font-bold text-sm">
                                                        {client.nom.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full ring-2 ring-white"></div>
                                            </div>

                                            <div className="text-left hidden md:block mr-2">
                                                <p className="text-sm font-bold text-gray-900 leading-tight">
                                                    {client.nom.split(' ')[0]}
                                                </p>
                                                <p className="text-xs text-gray-500 leading-tight">
                                                    {client.entreprise}
                                                </p>
                                            </div>

                                            <button
                                                onClick={handleLogout}
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 group/btn"
                                                title="Se déconnecter"
                                            >
                                                <LogOut className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Menu mobile */}
                            {showMobileMenu && (
                                <div className="lg:hidden border-t border-gray-200 bg-white">
                                    <div className="px-4 py-3 space-y-1">
                                        {navigationItems.map((item) => {
                                            const Icon = item.icon;
                                            const isActive = activeSection === item.id;

                                            return (
                                                <button
                                                    key={item.id}
                                                    onClick={() => {
                                                        setActiveSection(item.id);
                                                        setShowMobileMenu(false);
                                                    }}
                                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                                        isActive
                                                            ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                    }`}
                                                >
                                                    <Icon className="h-5 w-5" />
                                                    <span className="font-medium">{item.label}</span>
                                                    {isActive && (
                                                        <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </nav>

                    {/* Contenu principal */}
                    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 mt-4">
                        <div className="px-4 py-6 sm:px-0">

                            {/* Section Accueil */}
                            {activeSection === 'accueil' && (
                                <>
                                    {/* Section de bienvenue */}
                                    <div className="relative bg-white rounded-2xl shadow-xl mb-8 border border-gray-100 overflow-hidden group">
                                        <div className="relative p-6 sm:p-8">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
                                                        <div className="relative">
                                                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                                                                <span className="text-white text-xl font-bold">
                                                                    {client.nom.charAt(0).toUpperCase()}
                                                                </span>
                                                            </div>
                                                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white"></div>
                                                        </div>
                                                        <div>
                                                            <h1 className="text-2xl font-bold text-gray-900">
                                                                Bonjour, {client.nom}
                                                            </h1>
                                                            <p className="text-gray-600 mt-1">Heureux de vous revoir</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                                                        <div className="space-y-4">
                                                            <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                                                <Building className="h-5 w-5 text-blue-600" />
                                                                <div>
                                                                    <p className="text-sm text-gray-600">Entreprise</p>
                                                                    <p className="font-semibold text-gray-900">{client.entreprise}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center space-x-3 p-4 bg-purple-50 rounded-xl border border-purple-100">
                                                                <User className="h-5 w-5 text-purple-600" />
                                                                <div>
                                                                    <p className="text-sm text-gray-600">Poste</p>
                                                                    <p className="font-semibold text-gray-900">{client.titre}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-4">
                                                            <div className="flex items-center space-x-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                                                <MapPin className="h-5 w-5 text-emerald-600" />
                                                                <div>
                                                                    <p className="text-sm text-gray-600">Sites actifs</p>
                                                                    <p className="font-semibold text-gray-900">{sites.length} site(s)</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center space-x-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
                                                                <Users className="h-5 w-5 text-amber-600" />
                                                                <div>
                                                                    <p className="text-sm text-gray-600">Équipe sécurité</p>
                                                                    <p className="font-semibold text-gray-900">{agentsAvecPaiements.length} agent(s)</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-6 pt-6 border-t border-gray-100">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                    <p className="text-sm text-gray-500">
                                                        Dernière connexion: Aujourd'hui à {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                    <div className="flex items-center space-x-2 text-xs text-gray-400">
                                                        <Shield className="h-3 w-3" />
                                                        <span>Environnement sécurisé</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Sites du client */}
                                    {sites.length > 0 && (
                                        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-100/50 border border-gray-100 p-6 sm:p-8 mb-8">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                                                <div>
                                                    <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
                                                        Vos sites
                                                    </h3>
                                                    <p className="text-gray-500 mt-2">
                                                        {sites.length} site{sites.length !== 1 ? 's' : ''} en surveillance
                                                    </p>
                                                </div>
                                                <div className="w-12 h-12 bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl flex items-center justify-center">
                                                    <Building className="w-6 h-6 text-emerald-600" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {sites.map((site) => (
                                                    <div
                                                        key={site.id}
                                                        className="group relative bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-gray-300 transition-all duration-300 hover:-translate-y-1"
                                                    >
                                                        <div className="flex items-start justify-between mb-4">
                                                            <div className="flex items-center space-x-3">
                                                                <div className="relative">
                                                                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg">
                                                                        <Building className="w-6 h-6" />
                                                                    </div>
                                                                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${site.etat === 'actif' ? 'bg-emerald-500' : 'bg-gray-400'} border-2 border-white rounded-full`}></div>
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-gray-900 group-hover:text-gray-700 transition-colors">
                                                                        {site.nom}
                                                                    </h4>
                                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${site.etat === 'actif' ? 'bg-green-50 text-green-700 ring-1 ring-green-200' : 'bg-gray-50 text-gray-700 ring-1 ring-gray-200'}`}>
                                                                        {site.etat}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Agents assignés avec pagination */}
                                    {agentsAvecPaiements.length > 0 && (
                                        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl shadow-gray-100/50 border border-gray-100 p-6 sm:p-8">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                                                <div>
                                                    <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
                                                        Vos agents de sécurité
                                                    </h3>
                                                    <p className="text-gray-500 mt-2">
                                                        {agentsAvecPaiements.length} agent{agentsAvecPaiements.length !== 1 ? 's' : ''} en service
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <label className="text-sm text-gray-600 whitespace-nowrap">
                                                        Agents par page:
                                                    </label>
                                                    <select
                                                        value={agentsPerPage}
                                                        onChange={(e) => {
                                                            setAgentsPerPage(Number(e.target.value));
                                                            setCurrentPage(1);
                                                        }}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                    >
                                                        <option value={3}>3</option>
                                                        <option value={6}>6</option>
                                                        <option value={9}>9</option>
                                                        <option value={12}>12</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                                                {currentAgents.map((agentData) => (
                                                    <div
                                                        key={agentData.agent.id}
                                                        className="group relative bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-gray-300 transition-all duration-300 hover:-translate-y-1"
                                                    >
                                                        <div className="flex items-start justify-between mb-4">
                                                            <div className="flex items-center space-x-3">
                                                                <div className="relative">
                                                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg">
                                                                        {agentData.agent.nom_complet.split(' ').map(n => n[0]).join('').toUpperCase()}
                                                                    </div>
                                                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-gray-900 group-hover:text-gray-700 transition-colors">
                                                                        {agentData.agent.nom_complet}
                                                                    </h4>
                                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 ring-1 ring-blue-200">
                                                                        {agentData.agent.specialite}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-4">
                                                            <div className="flex items-center text-gray-600">
                                                                <Phone className="w-4 h-4 mr-3 text-gray-400" />
                                                                <span className="text-sm">
                                                                    <span className="font-medium text-gray-500">Tél:</span> {agentData.agent.telephone}
                                                                </span>
                                                            </div>

                                                            {/* Informations de paiement mensuel */}
                                                            <div className="space-y-3">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-sm font-medium text-gray-500">Mensuel:</span>
                                                                    <span className="font-semibold text-gray-900">
                                                                        {agentData.montant_mensuel?.toLocaleString()} FCFA
                                                                    </span>
                                                                </div>

                                                                {/* Liste des mois avec statut de paiement */}
                                                                <div className="space-y-2">
                                                                    <h5 className="text-sm font-medium text-gray-700 mb-2">Paiements par mois:</h5>
                                                                    <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                                                                        {agentData.situation_mensuelle?.map((mois) => (
                                                                            <div
                                                                                key={mois.mois}
                                                                                className={`p-2 rounded-lg border text-xs transition-colors ${
                                                                                    mois.statut === 'payé'
                                                                                        ? 'bg-green-50 border-green-200 text-green-700'
                                                                                        : mois.statut === 'partiel'
                                                                                        ? 'bg-yellow-50 border-yellow-200 text-yellow-700'
                                                                                        : 'bg-red-50 border-red-200 text-red-700'
                                                                                } ${mois.est_mois_courant ? 'ring-2 ring-blue-300' : ''}`}
                                                                            >
                                                                                <div className="font-medium truncate">{mois.mois_nom}</div>
                                                                                <div className="flex justify-between items-center mt-1">
                                                                                    <span className={`w-2 h-2 rounded-full ${
                                                                                        mois.statut === 'payé' ? 'bg-green-500' :
                                                                                        mois.statut === 'partiel' ? 'bg-yellow-500' : 'bg-red-500'
                                                                                    }`}></span>
                                                                                    <span className="font-semibold">
                                                                                        {mois.montant_paye.toLocaleString()} FCFA
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>

                                                                {/* Résumé du statut actuel */}
                                                                <div className="pt-2 border-t border-gray-200">
                                                                    <div className="flex justify-between items-center text-sm">
                                                                        <span className="text-gray-600">Statut actuel:</span>
                                                                        <span className={`font-semibold ${
                                                                            agentData.situation_mensuelle?.find(m => m.est_mois_courant)?.statut === 'payé'
                                                                                ? 'text-green-600'
                                                                                : agentData.situation_mensuelle?.find(m => m.est_mois_courant)?.statut === 'partiel'
                                                                                ? 'text-yellow-600'
                                                                                : 'text-red-600'
                                                                        }`}>
                                                                            {agentData.situation_mensuelle?.find(m => m.est_mois_courant)?.statut?.toUpperCase() || 'N/A'}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Pagination */}
                                            {totalPages > 1 && (
                                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
                                                    <div className="text-sm text-gray-600">
                                                        Page {currentPage} sur {totalPages} -
                                                        Affichage de {indexOfFirstAgent + 1} à {Math.min(indexOfLastAgent, agentsAvecPaiements.length)}
                                                        sur {agentsAvecPaiements.length} agents
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        {/* Bouton précédent */}
                                                        <button
                                                            onClick={() => handlePageChange(currentPage - 1)}
                                                            disabled={currentPage === 1}
                                                            className={`p-2 rounded-lg border transition-colors ${
                                                                currentPage === 1
                                                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <ChevronDown className="w-4 h-4 transform rotate-90" />
                                                        </button>

                                                        {/* Numéros de page */}
                                                        <div className="flex items-center gap-1">
                                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                                                <button
                                                                    key={page}
                                                                    onClick={() => handlePageChange(page)}
                                                                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                                                        currentPage === page
                                                                            ? 'bg-blue-600 text-white'
                                                                            : 'text-gray-600 hover:bg-gray-100'
                                                                    }`}
                                                                >
                                                                    {page}
                                                                </button>
                                                            ))}
                                                        </div>

                                                        {/* Bouton suivant */}
                                                        <button
                                                            onClick={() => handlePageChange(currentPage + 1)}
                                                            disabled={currentPage === totalPages}
                                                            className={`p-2 rounded-lg border transition-colors ${
                                                                currentPage === totalPages
                                                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            <ChevronDown className="w-4 h-4 transform -rotate-90" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Section Témoignages */}
                            {activeSection === 'temoignages' && (
                                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl shadow-gray-100/70 border border-gray-200/80 p-6 sm:p-8">
                                    <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-8 pb-6 border-b border-gray-200/60">
                                        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                                            <MessageSquare className="w-7 h-7 text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight bg-gradient-to-br from-gray-900 to-gray-700 bg-clip-text text-transparent">
                                                Témoignage sur un agent
                                            </h2>
                                            <p className="text-gray-500 mt-1 text-sm font-medium">
                                                Partagez votre expérience avec nos agents de sécurité
                                            </p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleSubmitTemoignage} className="space-y-8">
                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <User className="w-4 h-4 mr-2 text-blue-500" />
                                                Agent concerné *
                                            </label>
                                            <div className="relative">
                                                <select
                                                    value={temoignage.agentId}
                                                    onChange={(e) => setTemoignage(prev => ({
                                                        ...prev,
                                                        agentId: e.target.value
                                                    }))}
                                                    className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 hover:border-gray-300 appearance-none cursor-pointer"
                                                    required
                                                >
                                                    <option value="">Sélectionnez un agent</option>
                                                    {agentsAvecPaiements.map((agentData) => (
                                                        <option key={agentData.agent.id} value={agentData.agent.id}>
                                                            {agentData.agent.nom_complet} - {agentData.agent.specialite}
                                                        </option>
                                                    ))}
                                                </select>
                                                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors w-5 h-5" />
                                                <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none w-5 h-5" />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Star className="w-4 h-4 mr-2 text-amber-500 fill-current" />
                                                Note *
                                            </label>
                                            <div className="flex justify-center space-x-1 bg-gray-50/80 rounded-2xl p-4 sm:p-6 border-2 border-gray-200/60">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setTemoignage(prev => ({
                                                            ...prev,
                                                            rating: star
                                                        }))}
                                                        className="transform hover:scale-125 active:scale-95 transition-all duration-300 focus:outline-none group"
                                                    >
                                                        <Star
                                                            className={`w-8 h-8 sm:w-12 sm:h-12 transition-all duration-300 ${star <= temoignage.rating
                                                                ? "text-amber-400 fill-current drop-shadow-lg"
                                                                : "text-gray-300 group-hover:text-amber-200"
                                                                }`}
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Calendar className="w-4 h-4 mr-2 text-green-500" />
                                                Durée de collaboration *
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={temoignage.duree}
                                                    onChange={(e) => setTemoignage(prev => ({
                                                        ...prev,
                                                        duree: e.target.value
                                                    }))}
                                                    className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all duration-300 hover:border-gray-300"
                                                    placeholder="Ex: 6 mois, 1 an, 2 ans..."
                                                    required
                                                />
                                                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors w-5 h-5" />
                                            </div>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <MessageSquare className="w-4 h-4 mr-2 text-purple-500" />
                                                Commentaire *
                                            </label>
                                            <div className="relative">
                                                <textarea
                                                    value={temoignage.text}
                                                    onChange={(e) => setTemoignage(prev => ({
                                                        ...prev,
                                                        text: e.target.value
                                                    }))}
                                                    rows={5}
                                                    className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-300 hover:border-gray-300 resize-none"
                                                    placeholder="Décrivez en détail votre expérience avec cet agent de sécurité..."
                                                    required
                                                />
                                                <MessageSquare className="absolute left-4 top-4 text-gray-400 group-focus-within:text-purple-500 transition-colors w-5 h-5" />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <TrendingUp className="w-4 h-4 mr-2 text-emerald-500" />
                                                Résultats obtenus
                                            </label>

                                            <div className="space-y-3 mb-4">
                                                {temoignage.resultats.filter(r => r).map((resultat, index) => (
                                                    <div key={index} className="flex items-center group animate-fadeIn">
                                                        <div className="flex-1 bg-gradient-to-r from-emerald-50/80 to-white border-2 border-emerald-200/60 px-4 sm:px-5 py-3 rounded-2xl flex items-center shadow-sm hover:shadow-md transition-all duration-300">
                                                            <div className="w-2 h-2 bg-emerald-400 rounded-full mr-3 flex-shrink-0"></div>
                                                            <span className="text-gray-700 font-medium text-sm sm:text-base">{resultat}</span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => supprimerResultat(index)}
                                                            className="ml-3 opacity-0 group-hover:opacity-100 transition-all duration-300 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                                                <div className="relative flex-1">
                                                    <input
                                                        type="text"
                                                        value={nouveauResultat}
                                                        onChange={(e) => setNouveauResultat(e.target.value)}
                                                        className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-3 pl-11 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all duration-300 hover:border-gray-300"
                                                        placeholder="Ajouter un résultat obtenu..."
                                                    />
                                                    <Plus className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={ajouterResultat}
                                                    disabled={!nouveauResultat.trim()}
                                                    className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 disabled:from-gray-300 disabled:to-gray-400 text-white px-4 sm:px-6 py-3 rounded-2xl transition-all duration-300 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl hover:shadow-emerald-500/25 transform hover:-translate-y-0.5 disabled:hover:translate-y-0 flex items-center justify-center space-x-2"
                                                >
                                                    <Plus className="w-5 h-5" />
                                                    <span>Ajouter</span>
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 sm:py-5 px-6 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/30 disabled:hover:scale-100 disabled:hover:shadow-none disabled:cursor-not-allowed flex items-center justify-center space-x-3 group"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                                                    <span className="text-lg">Publication en cours...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" />
                                                    <span className="text-lg">Publier le témoignage</span>
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {/* Section Paiements */}
                            {activeSection === 'paiements' && (
                                <div className="space-y-8">
                                    <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl shadow-gray-100/70 border border-gray-200/80 p-6 sm:p-8">
                                        <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-8 pb-6 border-b border-gray-200/60">
                                            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                                <CreditCard className="w-7 h-7 text-white" />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight bg-gradient-to-br from-gray-900 to-gray-700 bg-clip-text text-transparent">
                                                    Paiement des agents
                                                </h2>
                                                <p className="text-gray-500 mt-1 text-sm font-medium">
                                                    Gérez les paiements de vos agents de sécurité
                                                </p>
                                            </div>
                                        </div>

                                        <form onSubmit={handleSubmitPaiement} className="space-y-8">
                                            <div className="group">
                                                <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                    <User className="w-4 h-4 mr-2 text-blue-500" />
                                                    Agent à payer *
                                                </label>
                                                <div className="relative">
                                                    <select
                                                        value={paiement.agentId}
                                                        onChange={(e) => {
                                                            setPaiement(prev => ({
                                                                ...prev,
                                                                agentId: e.target.value
                                                            }));
                                                            if (e.target.value) {
                                                                handleLoadPaiementsAgent(e.target.value);
                                                            }
                                                        }}
                                                        className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 hover:border-gray-300 appearance-none cursor-pointer"
                                                        required
                                                    >
                                                        <option value="">Sélectionnez un agent</option>
                                                        {agentsAvecPaiements.map((agentData) => (
                                                            <option key={agentData.agent.id} value={agentData.agent.id}>
                                                                {agentData.agent.nom_complet} - {agentData.agent.specialite}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors w-5 h-5" />
                                                    <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none w-5 h-5" />
                                                </div>
                                            </div>

                                            {paiementsAgent && (
                                                <div className="space-y-6">
                                                    {/* Situation du mois courant */}
                                                    <div className="bg-gradient-to-br from-blue-50/80 to-indigo-50/60 border-2 border-blue-200/60 rounded-2xl p-4 sm:p-6 shadow-lg shadow-blue-500/10">
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                                                            <h4 className="font-bold text-blue-900 text-lg flex items-center">
                                                                <BarChart3 className="w-5 h-5 mr-2" />
                                                                Situation de paiement - {paiementsAgent.moisActuel}
                                                            </h4>
                                                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                                                                {paiementsAgent.agent?.nom_complet}
                                                            </span>
                                                        </div>

                                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-blue-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-blue-600 mb-1">
                                                                    {paiementsAgent.totalPayeCeMois?.toLocaleString()} FCFA
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-blue-700 font-medium">Payé ce mois</div>
                                                            </div>

                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-blue-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-gray-700 mb-1">
                                                                    {paiementsAgent.montantMensuel?.toLocaleString()} FCFA
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-gray-600 font-medium">Montant mensuel</div>
                                                            </div>

                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-orange-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-orange-600 mb-1">
                                                                    {paiementsAgent.resteAPayerCeMois?.toLocaleString()} FCFA
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-orange-700 font-medium">Reste ce mois</div>
                                                            </div>

                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-green-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-green-600 mb-1">
                                                                    {paiementsAgent.pourcentagePayeCeMois}%
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-green-700 font-medium">Progression</div>
                                                            </div>
                                                        </div>

                                                        {/* Barre de progression */}
                                                        <div className="mb-4">
                                                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                                                                <span>Progression du paiement mensuel</span>
                                                                <span>{paiementsAgent.pourcentagePayeCeMois}%</span>
                                                            </div>
                                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                                <div
                                                                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                                                                    style={{ width: `${paiementsAgent.pourcentagePayeCeMois}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Situation annuelle */}
                                                    <div className="bg-gradient-to-br from-purple-50/80 to-pink-50/60 border-2 border-purple-200/60 rounded-2xl p-4 sm:p-6 shadow-lg shadow-purple-500/10">
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                                                            <h4 className="font-bold text-purple-900 text-lg flex items-center">
                                                                <Calendar className="w-5 h-5 mr-2" />
                                                                Situation Annuelle {new Date().getFullYear()}
                                                            </h4>
                                                            <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                                                                Total Annuel
                                                            </span>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4">
                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-purple-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-purple-600 mb-1">
                                                                    {paiementsAgent.situation_annuelle?.total_paye_annee?.toLocaleString()} FCFA
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-purple-700 font-medium">Total payé cette année</div>
                                                            </div>

                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-purple-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-gray-700 mb-1">
                                                                    {paiementsAgent.situation_annuelle?.total_attendu_annee?.toLocaleString()} FCFA
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-gray-600 font-medium">Total attendu</div>
                                                            </div>

                                                            <div className="text-center p-3 sm:p-4 bg-white/60 rounded-xl border border-orange-200/40">
                                                                <div className="text-lg sm:text-2xl font-bold text-orange-600 mb-1">
                                                                    {paiementsAgent.situation_annuelle?.total_restant_annee?.toLocaleString()} FCFA
                                                                </div>
                                                                <div className="text-xs sm:text-sm text-orange-700 font-medium">Reste à payer</div>
                                                            </div>
                                                        </div>

                                                        {/* Barre de progression annuelle */}
                                                        <div>
                                                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                                                                <span>Progression annuelle</span>
                                                                <span>{paiementsAgent.situation_annuelle?.pourcentage_paye_annee}%</span>
                                                            </div>
                                                            <div className="w-full bg-gray-200 rounded-full h-3">
                                                                <div
                                                                    className="bg-purple-500 h-3 rounded-full transition-all duration-300"
                                                                    style={{ width: `${paiementsAgent.situation_annuelle?.pourcentage_paye_annee}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Situation mensuelle détaillée */}
                                                    <div className="bg-gradient-to-br from-emerald-50/80 to-teal-50/60 border-2 border-emerald-200/60 rounded-2xl p-4 sm:p-6 shadow-lg shadow-emerald-500/10">
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                                                            <h4 className="font-bold text-emerald-900 text-lg flex items-center">
                                                                <History className="w-5 h-5 mr-2" />
                                                                Situation Mensuelle Détaillée
                                                            </h4>
                                                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">
                                                                {paiementsAgent.situation_mensuelle?.length || 12} mois
                                                            </span>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                                                            {paiementsAgent.situation_mensuelle?.map((situation: SituationMensuelle) => (
                                                                <div
                                                                    key={situation.mois}
                                                                    className={`p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 ${
                                                                        situation.est_mois_courant
                                                                            ? 'bg-white border-blue-300 shadow-lg scale-105'
                                                                            : 'bg-white/60 border-gray-200/60'
                                                                    } ${
                                                                        situation.statut === 'payé'
                                                                            ? 'hover:border-green-300'
                                                                            : situation.statut === 'partiel'
                                                                            ? 'hover:border-yellow-300'
                                                                            : 'hover:border-red-300'
                                                                    }`}
                                                                >
                                                                    <div className="flex justify-between items-start mb-3">
                                                                        <div>
                                                                            <h5 className="font-bold text-gray-900 text-sm">
                                                                                {situation.mois_nom}
                                                                            </h5>
                                                                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                                                                                situation.statut === 'payé'
                                                                                    ? 'bg-green-100 text-green-800 border border-green-200'
                                                                                    : situation.statut === 'partiel'
                                                                                    ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                                                                    : 'bg-red-100 text-red-800 border border-red-200'
                                                                            }`}>
                                                                                {situation.statut}
                                                                            </span>
                                                                        </div>
                                                                        {situation.est_mois_courant && (
                                                                            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">
                                                                                Actuel
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    <div className="space-y-2 text-xs">
                                                                        <div className="flex justify-between">
                                                                            <span className="text-gray-600">Payé:</span>
                                                                            <span className="font-semibold text-green-600">
                                                                                {situation.montant_paye.toLocaleString()} FCFA
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex justify-between">
                                                                            <span className="text-gray-600">Reste:</span>
                                                                            <span className="font-semibold text-orange-600">
                                                                                {situation.reste_a_payer.toLocaleString()} FCFA
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex justify-between">
                                                                            <span className="text-gray-600">Total:</span>
                                                                            <span className="font-semibold text-gray-700">
                                                                                {situation.montant_mensuel.toLocaleString()} FCFA
                                                                            </span>
                                                                        </div>
                                                                    </div>

                                                                    {/* Mini barre de progression */}
                                                                    <div className="mt-3">
                                                                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                                                                            <div
                                                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                                                    situation.statut === 'payé'
                                                                                        ? 'bg-green-500'
                                                                                        : situation.statut === 'partiel'
                                                                                        ? 'bg-yellow-500'
                                                                                        : 'bg-red-500'
                                                                                }`}
                                                                                style={{ width: `${situation.pourcentage_paye}%` }}
                                                                            ></div>
                                                                        </div>
                                                                        <div className="text-xs text-gray-500 text-right mt-1">
                                                                            {situation.pourcentage_paye}%
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                                <div className="group">
                                                    <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                        <FileText className="w-4 h-4 mr-2 text-purple-500" />
                                                        Type de paiement *
                                                    </label>
                                                    <div className="relative">
                                                        <select
                                                            value={paiement.typePaiement}
                                                            onChange={(e) => setPaiement(prev => ({
                                                                ...prev,
                                                                typePaiement: e.target.value
                                                            }))}
                                                            className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-300 hover:border-gray-300 appearance-none cursor-pointer"
                                                        >
                                                            <option value="complet">Paiement complet</option>
                                                            <option value="partiel">Paiement partiel</option>
                                                        </select>
                                                        <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-500 transition-colors w-5 h-5" />
                                                    </div>
                                                </div>

                                                <div className="group">
                                                    <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                        <Smartphone className="w-4 h-4 mr-2 text-indigo-500" />
                                                        Mode de paiement *
                                                    </label>
                                                    <div className="relative">
                                                        <select
                                                            value={paiement.modePaiement}
                                                            onChange={(e) => setPaiement(prev => ({
                                                                ...prev,
                                                                modePaiement: e.target.value
                                                            }))}
                                                            className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all duration-300 hover:border-gray-300 appearance-none cursor-pointer"
                                                        >
                                                            <option value="virement">Virement bancaire</option>
                                                            <option value="especes">Espèces</option>
                                                            <option value="cheque">Chèque</option>
                                                            <option value="mobile">Paiement mobile</option>
                                                        </select>
                                                        <Smartphone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors w-5 h-5" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                                                <div className="group">
                                                    <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                        <Calendar className="w-4 h-4 mr-2 text-green-500" />
                                                        Date de paiement *
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="date"
                                                            value={paiement.datePaiement}
                                                            onChange={(e) => setPaiement(prev => ({
                                                                ...prev,
                                                                datePaiement: e.target.value
                                                            }))}
                                                            className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all duration-300 hover:border-gray-300"
                                                            required
                                                        />
                                                        <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors w-5 h-5" />
                                                    </div>
                                                </div>

                                                <div className="group">
                                                    <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                        <DollarSign className="w-4 h-4 mr-2 text-amber-500" />
                                                        Montant (FCFA) *
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            value={paiement.montant}
                                                            onChange={(e) => setPaiement(prev => ({
                                                                ...prev,
                                                                montant: e.target.value
                                                            }))}
                                                            className="w-full border-2 border-gray-200/80 bg-white/70 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-4 pl-12 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 transition-all duration-300 hover:border-gray-300"
                                                            placeholder="0"
                                                            required
                                                        />
                                                        <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-amber-500 transition-colors w-5 h-5" />
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-bold py-4 sm:py-5 px-6 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/30 disabled:hover:scale-100 disabled:hover:shadow-none disabled:cursor-not-allowed flex items-center justify-center space-x-3 group"
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                                                        <span className="text-lg">Traitement du paiement...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <CreditCard className="w-6 h-6 transform group-hover:scale-110 transition-transform" />
                                                        <span className="text-lg">Effectuer le paiement</span>
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            )}

                            {/* Section Services */}
                            {activeSection === 'services' && (
                                <div className="space-y-8">
                                    <div className="text-center">
                                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                            Services & Support
                                        </h1>
                                        <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
                                            Demandez un service, suivez vos demandes ou contactez notre équipe de support
                                        </p>
                                    </div>

                                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                                        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 sm:p-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                                    <PlusCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                                </div>
                                                <h2 className="text-xl sm:text-2xl font-bold text-white">
                                                    Nouvelle Demande de Service
                                                </h2>
                                            </div>
                                        </div>

                                        <div className="p-4 sm:p-6 lg:p-8">
                                            <form onSubmit={handleDemanderService} className="space-y-6 sm:space-y-8">
                                                <div className="group">
                                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                        Type de service *
                                                    </label>
                                                    <select
                                                        value={nouveauService.type}
                                                        onChange={(e) => setNouveauService(prev => ({
                                                            ...prev,
                                                            type: e.target.value
                                                        }))}
                                                        className="w-full border border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-200 appearance-none cursor-pointer hover:border-gray-300"
                                                        required
                                                    >
                                                        <option value="">Sélectionnez un type de service</option>
                                                        <option value="nouveau_site">Nouveau site à sécuriser</option>
                                                        <option value="renforcement">Renforcement d'effectifs</option>
                                                        <option value="equipement">Demande d'équipement</option>
                                                        <option value="formation">Formation du personnel</option>
                                                        <option value="modification">Modification de contrat</option>
                                                        <option value="autre">Autre demande</option>
                                                    </select>
                                                </div>

                                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                                                    <div className="group">
                                                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                            Niveau d'urgence
                                                        </label>
                                                        <select
                                                            value={nouveauService.urgence}
                                                            onChange={(e) => setNouveauService(prev => ({
                                                                ...prev,
                                                                urgence: e.target.value
                                                            }))}
                                                            className="w-full border border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-200 cursor-pointer hover:border-gray-300"
                                                        >
                                                            <option value="faible">🟢 Faible</option>
                                                            <option value="normal">🔵 Normal</option>
                                                            <option value="urgent">🟠 Urgent</option>
                                                            <option value="tres_urgent">🔴 Très urgent</option>
                                                        </select>
                                                    </div>

                                                    <div className="group">
                                                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                            Site concerné (optionnel)
                                                        </label>
                                                        <select
                                                            value={nouveauService.siteId}
                                                            onChange={(e) => setNouveauService(prev => ({
                                                                ...prev,
                                                                siteId: e.target.value
                                                            }))}
                                                            className="w-full border border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-200 cursor-pointer hover:border-gray-300"
                                                        >
                                                            <option value="">Tous les sites</option>
                                                            {sites.map((site) => (
                                                                <option key={site.id} value={site.id}>
                                                                    🏢 {site.nom}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="group">
                                                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                                                        Description détaillée *
                                                    </label>
                                                    <textarea
                                                        value={nouveauService.description}
                                                        onChange={(e) => setNouveauService(prev => ({
                                                            ...prev,
                                                            description: e.target.value
                                                        }))}
                                                        rows={5}
                                                        className="w-full border border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-200 resize-none hover:border-gray-300"
                                                        placeholder="Décrivez en détail votre demande de service..."
                                                        required
                                                    />
                                                </div>

                                                <div className="flex justify-end pt-4">
                                                    <button
                                                        type="submit"
                                                        disabled={isSubmitting}
                                                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold px-6 sm:px-8 py-3.5 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed shadow-lg hover:shadow-xl flex items-center space-x-2"
                                                    >
                                                        {isSubmitting ? (
                                                            <>
                                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                                <span>Envoi en cours...</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Send className="w-5 h-5" />
                                                                <span>Envoyer la demande</span>
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>

                                    {servicesDemandes.length > 0 && (
                                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                                            <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 sm:p-6 border-b border-gray-200">
                                                <h3 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                                                    <div className="p-2 bg-blue-100 rounded-lg">
                                                        <ListTodo className="w-5 h-5 text-blue-600" />
                                                    </div>
                                                    <span>Vos Demandes de Service</span>
                                                </h3>
                                            </div>

                                            <div className="p-4 sm:p-6 space-y-4">
                                                {servicesDemandes.map((demande) => (
                                                    <div key={demande.id} className="border border-gray-200 rounded-xl p-4 sm:p-6 hover:shadow-md transition-all duration-200">
                                                        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mb-3">
                                                            <h4 className="font-semibold text-gray-900 text-lg">
                                                                {demande.type}
                                                            </h4>
                                                            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeStyle(demande.statut)}`}>
                                                                {demande.statut}
                                                            </div>
                                                        </div>
                                                        <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                                                            {demande.description}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            )}
                        </div>
                    </main>
                </section>
                <Footer />
            </div>
        </>
    );
}

// Fonction utilitaire pour les badges de statut
const getStatusBadgeStyle = (statut: string) => {
    switch (statut) {
        case 'traité':
            return 'bg-green-100 text-green-800 border border-green-200';
        case 'en_cours':
            return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
        case 'en_attente':
            return 'bg-blue-100 text-blue-800 border border-blue-200';
        default:
            return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
};
