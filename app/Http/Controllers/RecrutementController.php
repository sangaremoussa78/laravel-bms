<?php

namespace App\Http\Controllers;

use App\Models\Footer;
use Inertia\Inertia;
use App\Models\Recrutement;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use App\Models\Candidature;
use Illuminate\Http\Request;

class RecrutementController extends Controller
{
    public function index()
    {
        $postes = Recrutement::get();
        $footer = Footer::first();


        return Inertia::render('recrutements', [
            'postesRecrutement' => $postes,
            'footerData'=> $footer
        ]);
    }
     public function show($id)
    {
        $poste = Recrutement::findOrFail($id);
            $footer = Footer::first();

        return Inertia::render('recrutementDetail', [
            'poste' => $poste,
            'footerData' => $footer,
        ]);
    }

    /**
     * Affiche le formulaire de postulation
     */
    public function postuler($id)
    {
        $poste = Recrutement::actif()
            ->findOrFail($id);
         $footer = Footer::first();


        return Inertia::render('recrutementPostuler', [
            'poste' => $poste,
            'footerData' => $footer,
        ]);
    }
    public function storeCandidature(Request $request, $id)
    {
        $poste = Recrutement::actif()->findOrFail($id);

        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'telephone' => 'required|string|max:20',
            'adresse' => 'required|string|max:500',
            'niveauEtude' => 'required|in:pas_diplome,def,bac,bt1,bt2,licence,master,doctorat,autre',
            'cv' => 'required|file|mimes:pdf,doc,docx|max:5120',
            'diplome' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'nom.string' => 'Le nom doit être du texte.',
            'nom.max' => 'Le nom ne doit pas dépasser 255 caractères.',
            'prenom.required' => 'Le prénom est obligatoire.',
            'prenom.string' => 'Le prénom doit être du texte.',
            'prenom.max' => 'Le prénom ne doit pas dépasser 255 caractères.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'telephone.string' => 'Le téléphone doit être du texte.',
            'telephone.max' => 'Le téléphone ne doit pas dépasser 20 caractères.',
            'adresse.required' => 'L\'adresse est obligatoire.',
            'adresse.string' => 'L\'adresse doit être du texte.',
            'adresse.max' => 'L\'adresse ne doit pas dépasser 500 caractères.',
            'niveauEtude.required' => 'Le niveau d\'étude est obligatoire.',
            'niveauEtude.in' => 'Le niveau d\'étude sélectionné est invalide.',
            'cv.required' => 'Le CV est obligatoire.',
            'cv.file' => 'Le CV doit être un fichier.',
            'cv.mimes' => 'Le CV doit être au format PDF, DOC ou DOCX.',
            'cv.max' => 'Le CV ne doit pas dépasser 5MB.',
            'diplome.file' => 'Le diplôme doit être un fichier.',
            'diplome.mimes' => 'Le diplôme doit être au format PDF, JPG, JPEG ou PNG.',
            'diplome.max' => 'Le diplôme ne doit pas dépasser 5MB.',
        ]);

        try {
            // Générer des noms de fichiers uniques
            $nomComplet = Str::slug($validated['prenom'] . '_' . $validated['nom']);
            $timestamp = now()->format('Ymd_His');

            // Gestion du CV
            $cvPath = null;
            if ($request->hasFile('cv')) {
                $cvFile = $request->file('cv');
                $cvDirectory = public_path('admin/cv');

                // Créer le dossier s'il n'existe pas
                if (!File::exists($cvDirectory)) {
                    File::makeDirectory($cvDirectory, 0755, true);
                }

                // Générer un nom de fichier unique
                $cvExtension = $cvFile->getClientOriginalExtension();
                $cvFileName = "cv_{$nomComplet}_{$timestamp}.{$cvExtension}";

                // Déplacer le fichier
                $cvFile->move($cvDirectory, $cvFileName);
                $cvPath = 'admin/cv/' . $cvFileName;
            }

            // Gestion du diplôme (conditionnel)
            $diplomePath = null;
            if ($request->hasFile('diplome') && $validated['niveauEtude'] !== 'pas_diplome') {
                $diplomeFile = $request->file('diplome');
                $diplomeDirectory = public_path('admin/diplomes');

                // Créer le dossier s'il n'existe pas
                if (!File::exists($diplomeDirectory)) {
                    File::makeDirectory($diplomeDirectory, 0755, true);
                }

                // Générer un nom de fichier unique
                $diplomeExtension = $diplomeFile->getClientOriginalExtension();
                $diplomeFileName = "diplome_{$nomComplet}_{$timestamp}.{$diplomeExtension}";

                // Déplacer le fichier
                $diplomeFile->move($diplomeDirectory, $diplomeFileName);
                $diplomePath = 'admin/diplomes/' . $diplomeFileName;
            }

            // Validation supplémentaire : diplôme requis si niveau d'étude différent de "pas de diplôme"
            if ($validated['niveauEtude'] !== 'pas_diplome' && !$request->hasFile('diplome')) {
                return redirect()->back()
                    ->with('error', 'Le diplôme est obligatoire pour le niveau d\'étude sélectionné.')
                    ->withInput();
            }

            // Création de la candidature
            Candidature::create([
                'recrutement_id' => $poste->id,
                'nom' => $validated['nom'],
                'prenom' => $validated['prenom'],
                'telephone' => $validated['telephone'],
                'adresse' => $validated['adresse'],
                'niveau_etude' => $validated['niveauEtude'],
                'cv_path' => $cvPath,
                'diplome_path' => $diplomePath,
                'statut' => 'en_attente',
            ]);

            return redirect()->route('recrutement.confirmation', $poste->id);

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de l\'envoi de votre candidature. Veuillez réessayer.')
                ->withInput();
        }
    }
    /**
     * Affiche la page de confirmation
     */
    public function confirmation($id)
    {
        $poste = Recrutement::findOrFail($id);
         $footer = Footer::first();

        return Inertia::render('recrutementConfirmation', [
            'poste' => $poste,
            'footerData' => $footer,
        ]);
    }
}
