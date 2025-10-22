import AuthenticatedSessionController from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, Mail, Lock } from 'lucide-react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    return (
        <>
            <Head title="Connexion - Bata Multi Service">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 font-instrument flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    {/* Carte de connexion */}
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                        {/* En-tête avec logo BMS */}
                        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-center">
                            {/* Logo BMS */}
                            <div className="bg-white/20 p-4 rounded-2xl inline-flex mb-4 shadow-lg">
                                <div className="bg-white rounded-xl p-3">
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                            <span className="text-white font-bold text-sm">B</span>
                                        </div>
                                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                            <span className="text-white font-bold text-sm">M</span>
                                        </div>
                                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                            <span className="text-white font-bold text-sm">S</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Nom de l'entreprise */}
                            <div className="mb-4">
                                <h2 className="text-white font-bold text-lg tracking-wide">
                                    BATA MULTI SERVICE
                                </h2>
                                <p className="text-blue-100 text-xs mt-1">
                                    Sécurité & Gardiennage
                                </p>
                            </div>

                            <h1 className="text-2xl font-bold text-white mb-2">
                                Connexion sécurisée
                            </h1>
                            <p className="text-blue-100 text-sm">
                                Accédez à votre espace professionnel
                            </p>
                        </div>

                        {/* Formulaire */}
                        <div className="p-8">
                            <Form
                                {...AuthenticatedSessionController.store.form()}
                                resetOnSuccess={['password']}
                                className="space-y-6"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        {/* Champ email */}
                                        <div className="space-y-2">
                                            <Label 
                                                htmlFor="email" 
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Adresse email
                                            </Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="email"
                                                    placeholder="email@example.com"
                                                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                            <InputError message={errors.email} />
                                        </div>

                                        {/* Champ mot de passe */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Label 
                                                    htmlFor="password"
                                                    className="text-sm font-medium text-gray-700"
                                                >
                                                    Mot de passe
                                                </Label>
                                                {canResetPassword && (
                                                    <TextLink
                                                        href={request()}
                                                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                                                        tabIndex={5}
                                                    >
                                                        Mot de passe oublié ?
                                                    </TextLink>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="password"
                                                    type="password"
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="current-password"
                                                    placeholder="Votre mot de passe"
                                                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                            <InputError message={errors.password} />
                                        </div>

                                        {/* Case à cocher "Se souvenir" */}
                                        <div className="flex items-center space-x-3">
                                            <Checkbox
                                                id="remember"
                                                name="remember"
                                                tabIndex={3}
                                                className="border-gray-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                                            />
                                            <Label 
                                                htmlFor="remember"
                                                className="text-sm text-gray-700 cursor-pointer"
                                            >
                                                Se souvenir de moi
                                            </Label>
                                        </div>

                                        {/* Bouton de connexion */}
                                        <Button
                                            type="submit"
                                            className="w-full h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg shadow-blue-500/25 transition-all duration-200"
                                            tabIndex={4}
                                            disabled={processing}
                                            data-test="login-button"
                                        >
                                            {processing ? (
                                                <>
                                                    <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
                                                    Connexion...
                                                </>
                                            ) : (
                                                'Se connecter'
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>

                            {/* Lien d'inscription */}
                            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                                <p className="text-sm text-gray-600">
                                    Nouveau chez Bata Multi Service ?{' '}
                                    <TextLink 
                                        href={register()} 
                                        tabIndex={5}
                                        className="text-blue-600 hover:text-blue-700 font-semibold"
                                    >
                                        Créer un compte
                                    </TextLink>
                                </p>
                            </div>

                            {/* Message de statut */}
                            {status && (
                                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                                    <p className="text-sm font-medium text-green-700">
                                        {status}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Informations de sécurité */}
                    <div className="mt-8 text-center">
                        <div className="inline-flex items-center space-x-2 text-xs text-gray-500 bg-white/50 backdrop-blur-sm px-4 py-3 rounded-lg border border-slate-200">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            <span>Connexion sécurisée et cryptée</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}