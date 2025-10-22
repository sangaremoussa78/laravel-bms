import { Head, usePage } from '@inertiajs/react';

import { type SharedData } from '@/types';

// Import des composants
import Header from '@/components/Welcome/Header';
import HeroSection from '@/components/Welcome/HeroSection';
import AboutSection from '@/components/Welcome/AboutSection';
import ServicesSection from '@/components/Welcome/ServicesSection';
import WhyChooseUsSection from '@/components/Welcome/WhyChooseUsSection';
import EquipmentSection from '@/components/Welcome/EquipmentSection';
import AgentsSection from '@/components/Welcome/AgentsSection';

import PricingSection from '@/components/Welcome/PricingSection';

import Footer from '@/components/Welcome/Footer';
import Annexes from '@/components/Welcome/Annexes';
import VideoSection from '@/components/Welcome/VideoSection';
import TestimonialsSection from '@/components/Welcome/TestimonialsSection';
import Contact from '@/components/Welcome/Contact';

export default function welcome({ diapos,aboutData,servicesData, equipementsData ,agentsData,pricingData,videoData,annexesData,testimonialsData,contactsData}:
     { diapos: any[] ,aboutData:any,servicesData:any, equipementsData:any ,agentsData:any,pricingData:any,videoData:any,annexesData:any,testimonialsData:any,contactsData:any}) {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Bata Multi Service - Leader en Sécurité & Gardiennage">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-white text-gray-900 font-instrument">
                <Header />
                <HeroSection  diapos={diapos}/>
                <AboutSection aboutData={aboutData} />
               <ServicesSection servicesData={servicesData} />
                <WhyChooseUsSection  />
                <EquipmentSection equipementsData={equipementsData} />
                <AgentsSection  agentsData={agentsData}/>
                <PricingSection pricingData={pricingData}/>
                <VideoSection videoData={videoData}/>

                <Annexes annexesData={annexesData}/>
                <TestimonialsSection testimonialsData={testimonialsData}/>
                <Contact contactsData={contactsData}/>
                <Footer/>

            </div>
        </>
    );
}
