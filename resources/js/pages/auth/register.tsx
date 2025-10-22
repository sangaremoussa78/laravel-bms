import RegisteredUserController from '@/actions/App/Http/Controllers/Auth/RegisteredUserController';
import { login } from '@/routes';
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, Mail, Lock, User } from 'lucide-react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

export default function Register() {
    return (
        <>
            <Head title="Inscription - Bata Multi Service">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 font-instrument flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    {/* Carte d'inscription */}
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
                                Créer un compte
                            </h1>
                            <p className="text-blue-100 text-sm">
                                Rejoignez notre plateforme professionnelle
                            </p>
                        </div>

                        {/* Formulaire */}
                        <div className="p-8">
                            <Form
                                {...RegisteredUserController.store.form()}
                                resetOnSuccess={['password', 'password_confirmation']}
                                disableWhileProcessing
                                className="space-y-6"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        {/* Champ nom */}
                                        <div className="space-y-2">
                                            <Label 
                                                htmlFor="name"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Nom complet
                                            </Label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="name"
                                                    type="text"
                                                    required
                                                    autoFocus
                                                    tabIndex={1}
                                                    autoComplete="name"
                                                    name="name"
                                                    placeholder="Votre nom complet"
                                                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.name}
                                                className="mt-2"
                                            />
                                        </div>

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
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="email"
                                                    name="email"
                                                    placeholder="email@example.com"
                                                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                            <InputError message={errors.email} />
                                        </div>

                                        {/* Champ mot de passe */}
                                        <div className="space-y-2">
                                            <Label 
                                                htmlFor="password"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Mot de passe
                                            </Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="password"
                                                    type="password"
                                                    required
                                                    tabIndex={3}
                                                    autoComplete="new-password"
                                                    name="password"
                                                    placeholder="Votre mot de passe"
                                                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                            <InputError message={errors.password} />
                                        </div>

                                        {/* Champ confirmation mot de passe */}
                                        <div className="space-y-2">
                                            <Label 
                                                htmlFor="password_confirmation"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Confirmer le mot de passe
                                            </Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="password_confirmation"
                                                    type="password"
                                                    required
                                                    tabIndex={4}
                                                    autoComplete="new-password"
                                                    name="password_confirmation"
                                                    placeholder="Confirmez votre mot de passe"
                                                    className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                            <InputError
                                                message={errors.password_confirmation}
                                            />
                                        </div>

                                        {/* Bouton d'inscription */}
                                        <Button
                                            type="submit"
                                            className="w-full h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg shadow-blue-500/25 transition-all duration-200 mt-2"
                                            tabIndex={5}
                                            data-test="register-user-button"
                                            disabled={processing}
                                        >
                                            {processing ? (
                                                <>
                                                    <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
                                                    Création du compte...
                                                </>
                                            ) : (
                                                'Créer mon compte'
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>

                            {/* Lien de connexion */}
                            <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                                <p className="text-sm text-gray-600">
                                    Vous avez déjà un compte ?{' '}
                                    <TextLink 
                                        href={login()} 
                                        tabIndex={6}
                                        className="text-blue-600 hover:text-blue-700 font-semibold"
                                    >
                                        Se connecter
                                    </TextLink>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Informations de sécurité */}
                    <div className="mt-8 text-center">
                        <div className="inline-flex items-center space-x-2 text-xs text-gray-500 bg-white/50 backdrop-blur-sm px-4 py-3 rounded-lg border border-slate-200">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            <span>Inscription sécurisée et cryptée</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}