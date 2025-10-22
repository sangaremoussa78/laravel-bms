<?php

namespace App\Http\Controllers;

use App\Models\Diaporama;
use App\Models\About;
use App\Models\Histoire;
use App\Models\Mission;
use App\Models\Gallery;
use App\Models\Service;
use App\Models\Equipement;
use App\Models\Chefequipe;
use App\Models\Site;
use App\Models\Contrat;
use App\Models\ProcessStep;
use App\Models\PricingPlan; // Ajouter PricingPlan
use App\Models\Temoignage;
use App\Models\VideoSection;
use App\Models\Annexe;
use App\Models\Testimonial;
use App\Models\Footer;
use App\Models\Contact;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AccueilController extends Controller
{
    public function index()
    {
        $diapos = Diaporama::all();
        $about = About::first();
        $histoire = Histoire::first();
        $mission = Mission::first();
        $galleries = Gallery::orderBy('id', 'asc')->get();
        $services = Service::orderBy('id', 'asc')->get();
        $equipements = Equipement::orderBy('id', 'asc')->get();
        $chefsEquipe = Chefequipe::with(['site'])->get();
        $sites = Site::with('client')->get();
        $contrats = Contrat::with(['client'])->get();
        $processSteps = ProcessStep::orderBy('id', 'asc')->get();
        $pricingPlans = PricingPlan::with('features')->orderBy('id', 'asc')->get(); // Ajouter les plans tarifaires
          $videoSection = VideoSection::first(); // Récupérer la section vidéo
 $annexes = Annexe::orderBy('id', 'asc')->get();
 $testimonials = Temoignage::with('client')->orderBy('id', 'asc')->get(); // Ajouter les témoignages
 $contacts = Contact::actif()->ordonne()->get();
  $footer = Footer::first();
        // Assurez-vous que c'est toujours une collection
        if ($diapos === null) {
            $diapos = [];
        }

        return Inertia::render('welcome', [
            'diapos' => $diapos,
            'aboutData' => [
                'about' => $about,
                'histoire' => $histoire,
                'mission' => $mission,
                'galleries' => $galleries
            ],
            'servicesData' => $services,
            'equipementsData' => $equipements,
            'agentsData' => [
                'chefsEquipe' => $chefsEquipe,
                'sites' => $sites,
                'contrats' => $contrats,
                'processSteps' => $processSteps
            ],
            'pricingData' => $pricingPlans, // Ajouter les données tarifaires
            'videoData' => $videoSection,
             'annexesData' => $annexes,
             'testimonialsData' => $testimonials,
              'contactsData' => $contacts,
               'footerData' => $footer // Ajouter les données du footer
        ]);
    }
}
