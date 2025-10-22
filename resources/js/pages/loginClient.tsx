// pages/LoginClient.tsx
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Eye, EyeOff, LogIn, User, Lock, Shield, Building, User as UserIcon } from 'lucide-react';
import Swal from 'sweetalert2';

// Import des composants
import Header from '@/components/Welcome/Header';
import Footer from '@/components/Welcome/Footer';

interface LoginForm {
    username: string;
    password: string;
}

interface PageProps {
    errors?: Record<string, string>;
    [key:string]:unknown
}

export default function LoginClient() {
    const [form, setForm] = useState<LoginForm>({
        username: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { errors: serverErrors } = usePage<PageProps>().props;

    // Synchroniser les erreurs du serveur
    useEffect(() => {
        if (serverErrors) {
            setErrors(serverErrors);
        }
    }, [serverErrors]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
        // Effacer l'erreur du champ quand l'utilisateur commence à taper
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation côté client basique
        const newErrors: Record<string, string> = {};
        if (!form.username.trim()) newErrors.username = "Le nom d'utilisateur est obligatoire";
        if (!form.password.trim()) newErrors.password = "Le mot de passe est obligatoire";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);

        try {
              const formData: Record<string, any> = {
            username: form.username,
            password: form.password
        };
            await router.post('/client/login', formData, {
                onSuccess: (page) => {
                    console.log('Connexion réussie', page);
                    Swal.fire({
                        title: 'Connexion réussie!',
                        text: 'Vous êtes maintenant connecté à votre espace client',
                        icon: 'success',
                        timer: 3000,
                        showConfirmButton: false,
                    });
                    // La redirection est gérée par le contrôleur Laravel
                },
                onError: (errors) => {
                    console.log('Erreurs de connexion', errors);
                    setErrors(errors as Record<string, string>);

                    let errorMessage = "Vérifiez votre nom d'utilisateur et mot de passe";
                    if (errors.username) {
                        errorMessage = errors.username;
                    } else if (errors.password) {
                        errorMessage = errors.password;
                    }

                    Swal.fire({
                        title: 'Erreur de connexion',
                        text: errorMessage,
                        icon: 'error',
                        timer: 4000,
                    });
                },
                onFinish: () => {
                    setIsLoading(false);
                }
            });
        } catch (error) {
            console.error('Erreur lors de la connexion:', error);
            Swal.fire({
                title: 'Erreur',
                text: 'Une erreur est survenue lors de la connexion',
                icon: 'error',
                timer: 4000,
            });
            setIsLoading(false);
        }
    };

    return (
        <>
            <Head title="Espace Client - Bata Multi Service">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 text-gray-900 font-instrument">
                <Header />

                {/* Section Hero avec formulaire */}
                <div className="py-16 lg:py-24 p-4 mt-4">
                    <div className="container mx-auto px-4">
                        <div className="max-w-6xl mx-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                                {/* Texte de présentation */}
                                <div className="text-center lg:text-left">
                                    <div className="mb-8">
                                        <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center mx-auto lg:mx-0 mb-6">
                                            <Shield className="w-10 h-10 text-white" />
                                        </div>
                                        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                                            Espace <span className="text-blue-600">Client</span>
                                        </h1>
                                        <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                                            Accédez à votre espace personnel pour suivre vos services de sécurité,
                                            consulter vos rapports et gérer vos demandes.
                                        </p>
                                    </div>

                                    {/* Features */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 text-gray-700">
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                                <Building className="w-4 h-4 text-green-600" />
                                            </div>
                                            <span className="font-medium">Gestion de vos sites sécurisés</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-gray-700">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <UserIcon className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <span className="font-medium">Suivi des agents assignés</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-gray-700">
                                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                                <Lock className="w-4 h-4 text-purple-600" />
                                            </div>
                                            <span className="font-medium">Rapports de sécurité détaillés</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Formulaire de connexion */}
                                <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-10 border border-gray-100">
                                    <div className="text-center mb-8">
                                        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                                            Connexion Client
                                        </h2>
                                        <p className="text-gray-600">
                                            Entrez vos identifiants pour accéder à votre espace
                                        </p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Champ Nom d'utilisateur */}
                                        <div>
                                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                                                Nom d'utilisateur *
                                            </label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <User className="h-5 w-5 text-gray-400" />
                                                </div>
                                                <input
                                                    id="username"
                                                    name="username"
                                                    type="text"
                                                    value={form.username}
                                                    onChange={handleChange}
                                                    placeholder="Ex: lahouichie"
                                                    className={`block w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                                                        errors.username
                                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                            : 'border-gray-300 focus:border-blue-500'
                                                    }`}
                                                    disabled={isLoading}
                                                />
                                            </div>
                                            {errors.username && (
                                                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                    </svg>
                                                    {errors.username}
                                                </p>
                                            )}
                                        </div>

                                        {/* Champ Mot de passe */}
                                        <div>
                                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                                Mot de passe *
                                            </label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Lock className="h-5 w-5 text-gray-400" />
                                                </div>
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={form.password}
                                                    onChange={handleChange}
                                                    placeholder="Votre mot de passe"
                                                    className={`block w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                                                        errors.password
                                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                            : 'border-gray-300 focus:border-blue-500'
                                                    }`}
                                                    disabled={isLoading}
                                                />
                                                <button
                                                    type="button"
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    disabled={isLoading}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                                    ) : (
                                                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                                    )}
                                                </button>
                                            </div>
                                            {errors.password && (
                                                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                    </svg>
                                                    {errors.password}
                                                </p>
                                            )}
                                        </div>

                                        {/* Bouton de connexion */}
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:shadow-none disabled:cursor-not-allowed"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    Connexion en cours...
                                                </>
                                            ) : (
                                                <>
                                                    <LogIn className="w-5 h-5" />
                                                    Se connecter
                                                </>
                                            )}
                                        </button>

                                        {/* Lien vers création de compte */}
                                        <div className="text-center">
                                            <p className="text-gray-600">
                                                Vous n'avez pas de compte ?{' '}
                                                <a
                                                    href="/client/register"
                                                    className="text-blue-600 hover:text-blue-500 font-medium transition-colors"
                                                >
                                                    Créer un compte client
                                                </a>
                                            </p>
                                        </div>
                                    </form>

                                    {/* Informations de sécurité */}
                                    <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-200">
                                        <div className="flex items-start gap-3">
                                            <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm text-blue-800 font-medium">
                                                    Sécurité garantie
                                                </p>
                                                <p className="text-xs text-blue-600">
                                                    Votre session expirera après 12 heures d'inactivité.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <Footer />
            </div>
        </>
    );
}
