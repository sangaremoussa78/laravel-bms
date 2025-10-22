// pages/RecrutementConfirmation.tsx
import { Head, usePage } from '@inertiajs/react';

// Import des composants
import Header from '@/components/Welcome/Header';
import Footer from '@/components/Welcome/Footer';

interface RecrutementConfirmationPageProps {
    poste: {
        id: number;
        titre: string;
        departement: string;
    };
    footerData: any;
    [key: string]: unknown;
}

export default function RecrutementConfirmation() {
    const {
        poste
    } = usePage<RecrutementConfirmationPageProps>().props;

    return (
        <>
            <Head title="Candidature envoyée - Bata Multi Service">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                <Header />

                {/* Contenu de confirmation */}
                <section className="py-20 bg-white mt-30">
                    <div className="container mx-auto px-6 max-w-2xl text-center">
                        <div className="text-6xl mb-6">✅</div>

                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                            Candidature envoyée avec succès
                        </h1>

                        <div className="bg-gray-50 p-6 rounded-lg mb-8">
                            <p className="text-lg text-gray-700 mb-4">
                                Nous avons bien reçu votre candidature pour le poste de :
                            </p>
                            <p className="text-xl font-semibold text-gray-900">
                                {poste.titre}
                            </p>
                            <p className="text-gray-600">
                                Département: {poste.departement}
                            </p>
                        </div>

                        <div className="space-y-4 text-gray-600 mb-8">
                            <p>
                                Notre équipe des ressources humaines va étudier votre profil avec attention.
                            </p>
                            <p>
                                Si votre candidature retient notre attention, nous vous contacterons dans les plus brefs délais.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <a
                                href="/recrutement"
                                className="px-6 py-3 bg-blue-400 text-white font-semibold hover:bg-blue-500 transition-colors duration-300"
                            >
                                Voir d'autres offres
                            </a>
                            <a
                                href="/"
                                className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors duration-300"
                            >
                                Retour à l'accueil
                            </a>
                        </div>

                        <div className="mt-8 text-sm text-gray-500">
                            <p>
                                Vous avez des questions ?
                                <a href="mailto:rh@batamultiservice.com" className="text-gray-700 hover:text-gray-900 ml-1">
                                    Contactez notre service RH
                                </a>
                            </p>
                        </div>
                    </div>
                </section>

                <Footer />
            </div>
        </>
    );
}
