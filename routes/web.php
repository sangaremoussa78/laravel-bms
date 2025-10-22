<?php

use App\Http\Controllers\AccueilController;
use App\Http\Controllers\AccueilDirection;
use App\Http\Controllers\AgentContratController;
use App\Http\Controllers\AIChatController;
use App\Http\Controllers\ContratController;
use App\Http\Controllers\DirectionMembreController;
use App\Http\Controllers\FinancialAnalysisController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\RecrutementController;
use App\Http\Controllers\SecretariatController;
use App\Http\Controllers\SecretariatInformationController;
use App\Http\Controllers\SecretariatMembreController;
use App\Http\Controllers\SecretariatServiceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AdminAccueilController;
use App\Http\Controllers\DiaporamaController;
use App\Http\Controllers\AboutController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\EquipementsController;

use App\Http\Controllers\AgentController;
use App\Http\Controllers\AgentSectionController;
use App\Http\Controllers\ChefequipeController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\ProcessStepController;
use App\Http\Controllers\PricingPlanController;
use App\Http\Controllers\VideoSectionController;
use App\Http\Controllers\AnnexeController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\TestimonialController ;
use App\Http\Controllers\ContactController ;
use App\Http\Controllers\FooterController ;

   Route::get('/', [AccueilController::class,'index'])->name('home');


// routes/web.php
Route::get('/directions', [AccueilDirection::class, 'index'])->name('directions');
   // Nouvelle route pour Secretariat
Route::get('/secretariat', [SecretariatController::class, 'index'])->name('secretariat');
Route::get('/recrutement', [RecrutementController::class, 'index'])->name('recrutement');
Route::get('/recrutement/{id}', [RecrutementController::class, 'show'])->name('recrutement.show');
Route::get('/recrutement/{id}/postuler', [RecrutementController::class, 'postuler'])->name('recrutement.postuler');
Route::post('/recrutement/{id}/candidater', [RecrutementController::class, 'storeCandidature'])->name('recrutement.candidater');
Route::get('/recrutement/{id}/confirmation', [RecrutementController::class, 'confirmation'])->name('recrutement.confirmation');
//
Route::prefix('client')->group(function () {
    Route::get('/login', [ClientController::class, 'loginClient'])->name('client.login');
    Route::post('/login', [ClientController::class, 'login'])->name('client.login.connexion');

});
Route::prefix('client')->middleware(['auth:clients'])->group(function () {
     Route::post('/temoignages', [ClientController::class, 'storeTemoignage'])->name('client.temoignages.store');
    Route::post('/paiements', [ClientController::class, 'storePaiement'])->name('client.paiements.store');
    Route::get('/paiements/agents', [ClientController::class, 'getPaiementsTousAgents']);
    Route::post('/demandes-service', [ClientController::class, 'storeDemandeService'])->name('client.demandes-service.store');
    Route::post('/logout', [ClientController::class, 'logout'])->name('client.logout');
    Route::get('/paiements/agent/{agentId}', [ClientController::class, 'getPaiementsAgent']);
    Route::get('/accueil', [ClientController::class, 'accueilClient'])->name('client.accueil');

});





   Route::prefix("admin")->group(function ()
   {

   Route::middleware(['auth', 'verified'])->group(function () {


   Route::get('/accueil', [AdminAccueilController::class, 'admin'])->name('admin.accueil');

   //diaporama
    Route::get('/diaporama', [DiaporamaController::class, 'index'])->name('admin.diaporama.index');
    Route::post('/diaporama', [DiaporamaController::class, 'store'])->name('admin.diaporama.store');
    Route::put('/diaporama/{diaporama}', [DiaporamaController::class, 'update'])->name('admin.diaporama.update');
    Route::delete('/diaporama/{diaporama}', [DiaporamaController::class, 'destroy'])->name('admin.diaporama.destroy');
    Route::patch('/diaporama/{diaporama}/toggle-active', [DiaporamaController::class, 'toggleActive'])->name('admin.diaporama.toggle-active');

    //about
    Route::get('/about', [AboutController::class, 'index'])->name('admin.about.index');
    Route::post('/about', [AboutController::class, 'store'])->name('admin.about.store');
    Route::put('/about/{about}', [AboutController::class, 'update'])->name('admin.about.update');
    Route::delete('/about/{about}', [AboutController::class, 'destroy'])->name('admin.about.destroy');
    Route::get('/about/histoire', [AboutController::class, 'indexHistoire'])->name('admin.about.histoire.index');
    Route::post('/about/histoire', [AboutController::class, 'storeHistoire'])->name('admin.about.histoire.store');
    Route::put('/about/histoire/{histoire}', [AboutController::class, 'updateHistoire'])->name('admin.about.histoire.update');
    Route::delete('/about/histoire/{histoire}', [AboutController::class, 'destroyHistoire'])->name('admin.about.histoire.destroy');
        //missions
    Route::get('/about/missions', [AboutController::class, 'indexMissions'])->name('admin.about.missions.index');
   Route::post('/about/missions', [AboutController::class, 'storeMission'])->name('admin.about.missions.store');
Route::put('/about/missions/{mission}', [AboutController::class, 'updateMission'])->name('admin.about.missions.update');
Route::delete('/about/missions/{mission}', [AboutController::class, 'destroyMission'])->name('admin.about.missions.destroy');
Route::patch('/about/missions/{mission}/toggle-active', [AboutController::class, 'toggleMissionActive'])->name('admin.about.missions.toggle-active');
    //galleries
    Route::get('/about/galleries', [AboutController::class, 'indexGalleries'])->name('admin.about.galleries.index');
    Route::post('/about/galleries', [AboutController::class, 'storeGallery'])->name('admin.about.galleries.store');
    Route::put('/about/galleries/{gallery}', [AboutController::class, 'updateGallery'])->name('admin.about.galleries.update');
    Route::delete('/about/galleries/{gallery}', [AboutController::class, 'destroyGallery'])->name('admin.about.galleries.destroy');

    Route::get('/services', [ServiceController::class, 'index'])->name('admin.services.index');
    Route::post('/services', [ServiceController::class, 'store'])->name('admin.services.store');
    Route::put('/services/{service}', [ServiceController::class, 'update'])->name('admin.services.update');
    Route::delete('/services/{service}', [ServiceController::class, 'destroy'])->name('admin.services.destroy');

    //equipements
    //Route::get('/equipements', [EquipementController::class, 'index'])->name('admin.equipements.index');
    Route::get('/equipements', [EquipementsController::class, 'index'])->name('admin.equipements.index');

    Route::post('/equipements', [EquipementsController::class, 'store'])->name('admin.equipements.store');
    Route::put('/equipements/{equipement}', [EquipementsController::class, 'update'])->name('admin.equipements.update');
    Route::delete('/equipements/{equipement}', [EquipementsController::class, 'destroy'])->name('admin.equipements.destroy');
   //sections agents
      Route::get('/agent-sections', [AgentSectionController::class, 'index'])->name('admin.agent-sections.index');
    Route::post('/agent-sections', [AgentSectionController::class, 'store'])->name('admin.agent-sections.store');
    Route::post('/agent-sections/{agentSection}', [AgentSectionController::class, 'update'])->name('admin.agent-sections.update');
    Route::delete('/agent-sections/{agentSection}', [AgentSectionController::class, 'destroy'])->name('admin.agent-sections.destroy');
    //agents
      Route::get('/agents', [AgentController::class, 'index'])->name('admin.agents.index');
    Route::post('/agents', [AgentController::class, 'store'])->name('admin.agents.store');
    Route::post('/agents/{agent}', [AgentController::class, 'update'])->name('admin.agents.update');
    Route::delete('/agents/{agent}', [AgentController::class, 'destroy'])->name('admin.agents.destroy');
    //chefs equipes
     Route::get('/chef-equipes', [ChefequipeController::class, 'index'])->name('admin.chef-equipes.index');
    Route::post('/chef-equipes', [ChefequipeController::class, 'store'])->name('admin.chef-equipes.store');
    Route::post('/chef-equipes/{chefEquipe}', [ChefequipeController::class, 'update'])->name('admin.chef-equipes.update');
    Route::delete('/chef-equipes/{chefEquipe}', [ChefequipeController::class, 'destroy'])->name('admin.chef-equipes.destroy');
    //sites
      Route::get('/sites', [SiteController::class, 'index'])->name('admin.sites.index');
    Route::post('/sites', [SiteController::class, 'store'])->name('admin.sites.store');
    Route::post('/sites/{site}', [SiteController::class, 'update'])->name('admin.sites.update');
    Route::delete('/sites/{site}', [SiteController::class, 'destroy'])->name('admin.sites.destroy');
    //process step
     Route::get('/process-steps', [ProcessStepController::class, 'index'])->name('admin.process-steps.index');
    Route::post('/process-steps', [ProcessStepController::class, 'store'])->name('admin.process-steps.store');
    Route::post('/process-steps/{processStep}', [ProcessStepController::class, 'update'])->name('admin.process-steps.update');
    Route::delete('/process-steps/{processStep}', [ProcessStepController::class, 'destroy'])->name('admin.process-steps.destroy');
    //princings plan
     Route::get('/pricing-plans', [PricingPlanController::class, 'index'])->name('admin.pricing-plans.index');
    Route::post('/pricing-plans', [PricingPlanController::class, 'store'])->name('admin.pricing-plans.store');
    Route::post('/pricing-plans/{pricingPlan}', [PricingPlanController::class, 'update'])->name('admin.pricing-plans.update');
    Route::delete('/pricing-plans/{pricingPlan}', [PricingPlanController::class, 'destroy'])->name('admin.pricing-plans.destroy');
    //video sections
    Route::get('/video-upload', [VideoSectionController::class, 'indexVideo'])->name('admin.video-sections.upload-video');

    Route::get('/video-sections', [VideoSectionController::class, 'index'])->name('admin.video-sections.index');
    Route::post('/video-sections', [VideoSectionController::class, 'store'])->name('admin.video-sections.store');
    Route::post('/video-sections/{videoSection}', [VideoSectionController::class, 'update'])->name('admin.video-sections.update');
    Route::delete('/video-sections/{videoSection}', [VideoSectionController::class, 'destroy'])->name('admin.video-sections.destroy');
     Route::get('/annexes', [AnnexeController::class, 'index'])->name('admin.annexes.index');

    // Création d'une annexe
    Route::post('/annexes', [AnnexeController::class, 'store'])->name('admin.annexes.store');

    // Modification d'une annexe
    Route::post('/annexes/{annexe}', [AnnexeController::class, 'update'])->name('admin.annexes.update');

    // Suppression d'une annexe
    Route::delete('/annexes/{annexe}', [AnnexeController::class, 'destroy'])->name('admin.annexes.destroy');
    //clients
      Route::get('/clients', [ClientController::class, 'index'])->name('admin.clients.index');
    Route::post('/clients', [ClientController::class, 'store'])->name('admin.clients.store');
    Route::post('/clients/{client}', [ClientController::class, 'update'])->name('admin.clients.update');
     Route::delete('/clients/{client}', [ClientController::class, 'destroy'])->name('admin.clients.destroy');
      Route::get('/testimonials', [TestimonialController::class, 'index'])->name('admin.testimonials.index');
    Route::post('/testimonials', [TestimonialController::class, 'store'])->name('admin.testimonials.store');
    Route::post('/testimonials/{testimonial}', [TestimonialController::class, 'update'])->name('admin.testimonials.update');
    Route::delete('/testimonials/{testimonial}', [TestimonialController::class, 'destroy'])->name('admin.testimonials.destroy');
    //contacts
    Route::get('/contact', [ContactController::class, 'index'])->name('admin.contacts.index');
    Route::post('/contact', [ContactController::class, 'store'])->name('admin.contacts.store');
    Route::post('/contact/{contact}', [ContactController::class, 'update'])->name('admin.contacts.update');
    Route::delete('/contact/{contact}', [ContactController::class, 'destroy'])->name('admin.contacts.destroy');

    //secretariat
      Route::get('/secretariat/membres', [SecretariatMembreController::class, 'index'])
            ->name('admin.secretariat-membres.index');

        // Créer un membre (POST)
        Route::post('/secretariat/membres', [SecretariatMembreController::class, 'store'])
            ->name('admin.secretariat-membres.store');

        // Modifier un membre (PUT/PATCH)
        Route::put('/secretariat/membres/{secretariat_membre}', [SecretariatMembreController::class, 'update'])
            ->name('admin.secretariat-membres.update');

        // Supprimer un membre (DELETE)
        Route::delete('/secretariat/membres/{secretariat_membre}', [SecretariatMembreController::class, 'destroy'])
            ->name('admin.secretariat-membres.destroy');

        // Toggle statut actif/inactif (PATCH)
        Route::patch('/secretariat/membres/{secretariat_membre}/toggle-active', [SecretariatMembreController::class, 'toggleActive'])
            ->name('admin.secretariat-membres.toggle-active');

        ///secretariat services
         Route::get('/secretariat/services', [SecretariatServiceController::class, 'index'])
            ->name('admin.secretariat-services.index');

        Route::post('/secretariat/services', [SecretariatServiceController::class, 'store'])
            ->name('admin.secretariat-services.store');

        Route::put('/secretariat/services/{secretariat_service}', [SecretariatServiceController::class, 'update'])
            ->name('admin.secretariat-services.update');

        Route::delete('/secretariat/services/{secretariat_service}', [SecretariatServiceController::class, 'destroy'])
            ->name('admin.secretariat-services.destroy');

        Route::patch('/secretariat/services/{secretariat_service}/toggle-active', [SecretariatServiceController::class, 'toggleActive'])
            ->name('admin.secretariat-services.toggle-active');
        // secretariat informations
        Route::get('/secretariat/informations', [SecretariatInformationController::class, 'index'])
            ->name('admin.secretariat-informations.index');

        // Sauvegarder/mettre à jour les informations
        Route::post('/secretariat/informations', [SecretariatInformationController::class, 'store'])
            ->name('admin.secretariat-informations.store');
        ///directions membres
         Route::get('/direction/membres', [DirectionMembreController::class, 'index'])->name('admin.direction-membres.index');
    Route::post('/direction/membres', [DirectionMembreController::class, 'store'])->name('admin.direction-membres.store');
    Route::post('/direction/membres/{directionMembre}', [DirectionMembreController::class, 'update'])->name('admin.direction-membres.update');
    Route::delete('/direction/membres/{directionMembre}', [DirectionMembreController::class, 'destroy'])->name('admin.direction-membres.destroy');
    Route::patch('/direction/membres/{directionMembre}/toggle-active', [DirectionMembreController::class, 'toggleActive'])->name('admin.direction-membres.toggle-active');

   //contrat
   Route::get('/contrats', [ContratController::class, 'index'])->name('admin.contrats.index');
Route::post('/contrats', [ContratController::class, 'store'])->name('admin.contrats.store');
Route::post('/contrats/{contrat}', [ContratController::class, 'update'])->name('admin.contrats.update');
Route::delete('/contrats/{contrat}', [ContratController::class, 'destroy'])->name('admin.contrats.destroy');

//agent_contrats
Route::get('/agent-contrats', [AgentContratController::class, 'index'])->name('admin.agent-contrats.index');
Route::post('/agent-contrats', [AgentContratController::class, 'store'])->name('admin.agent-contrats.store');
Route::post('/agent-contrats/{agentContrat}', [AgentContratController::class, 'update'])->name('admin.agent-contrats.update');
Route::delete('/agent-contrats/{agentContrat}', [AgentContratController::class, 'destroy'])->name('admin.agent-contrats.destroy');
Route::get('/agent-contrats/contrat-info/{contrat}', [AgentContratController::class, 'getContratInfo'])->name('admin.agent-contrats.contrat-info');
//paiements
Route::get('/paiements', [PaiementController::class, 'index'])->name('admin.paiements.index');
Route::get('/paiements/export-grouped', [PaiementController::class, 'exportGrouped'])->name('admin.paiements.export-grouped');
Route::get('/paiements/export-detail', [PaiementController::class, 'exportDetail'])->name('admin.paiements.export-detail');
// routes/web.php ou routes/api.php
Route::get('/paiements/details', [PaiementController::class, 'getPaiementsDetails'])->name('paiements.details');
Route::get('/paiements/create', [PaiementController::class, 'create'])->name('admin.paiements.create');
Route::post('/paiements', [PaiementController::class, 'store'])->name('admin.paiements.store');
Route::get('/paiements/{paiement}/edit', [PaiementController::class, 'edit'])->name('admin.paiements.edit');
Route::post('/paiements/{paiement}', [PaiementController::class, 'update'])->name('admin.paiements.update');
Route::delete('/paiements/{paiement}', [PaiementController::class, 'destroy'])->name('admin.paiements.destroy');
Route::get('/paiements/agent-contrat-info/{agentContrat}', [PaiementController::class, 'getAgentContratInfo'])->name('admin.paiements.agent-contrat-info');
//footer
    Route::get('/footer', [FooterController::class, 'index'])->name('admin.footer.index');
    Route::post('/footer', [FooterController::class, 'store'])->name('admin.footer.store');
   Route::put('/footer/{footer}', [FooterController::class, 'update'])->name('admin.footer.update');
    Route::delete('/footer/{footer}', [FooterController::class, 'destroy'])->name('admin.footer.destroy');
    //ai
   // Route pour le dashboard

    Route::post('/ai/ask', [AIChatController::class, 'ask'])->name('admin.ai.ask');
    //raport
    Route::get('/paiements/export', [PaiementController::class, 'export'])->name('admin.paiements.export');

    //analyse financiere
        Route::get('/analyses-financieres/dashboard', [FinancialAnalysisController::class, 'dashboard'])->name('admin.financial.dashboard');
        Route::get('/analyses-financieres/clients', [FinancialAnalysisController::class, 'performanceClients'])->name('admin.financial.clients');
        Route::get('/analyses-financieres/sites', [FinancialAnalysisController::class, 'rentabiliteSites'])->name('admin.financial.sites');
        Route::get('/analyses-financieres/paiements', [FinancialAnalysisController::class, 'analysePaiements'])->name('admin.financial.payments');
        Route::get('/analyses-financieres/previsions', [FinancialAnalysisController::class, 'previsionsFinancieres'])->name('admin.financial.forecasts');

});
});


require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
