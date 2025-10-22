<?php

namespace App\Http\Controllers;

use App\Models\Footer;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FooterController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Récupérer le premier footer (ou null s'il n'y en a pas)
        $footer = Footer::first();

        return Inertia::render('admin/footer/footer', [
            'footer' => $footer
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom_entreprise' => 'required|string|max:255',
            'slogan' => 'required|string|max:255',
            'description' => 'required|string',
            'telephone' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'adresse' => 'required|string|max:255',
            'horaires' => 'required|string|max:255',
            'liens_services' => 'required|array|min:1',
            'liens_services.*' => 'required|string|max:255',
        ], [
            // Messages pour les champs requis
            'nom_entreprise.required' => 'Le nom de l\'entreprise est obligatoire.',
            'slogan.required' => 'Le slogan est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'telephone.required' => 'Le numéro de téléphone est obligatoire.',
            'email.required' => 'L\'adresse email est obligatoire.',
            'adresse.required' => 'L\'adresse est obligatoire.',
            'horaires.required' => 'Les horaires sont obligatoires.',

            // Messages pour les formats
            'email.email' => 'L\'adresse email doit être valide.',
            'email.max' => 'L\'adresse email ne doit pas dépasser 255 caractères.',

            // Messages pour les tableaux
            'liens_services.required' => 'Au moins un service doit être spécifié.',
            'liens_services.array' => 'Les services doivent être sous forme de liste.',
            'liens_services.min' => 'Au moins un service doit être spécifié.',
            'liens_services.*.required' => 'Chaque service doit avoir un nom.',
            'liens_services.*.string' => 'Chaque service doit être du texte.',
            'liens_services.*.max' => 'Le nom d\'un service ne doit pas dépasser 255 caractères.',

            // Messages pour les longueurs maximales
            'nom_entreprise.max' => 'Le nom de l\'entreprise ne doit pas dépasser 255 caractères.',
            'slogan.max' => 'Le slogan ne doit pas dépasser 255 caractères.',
            'telephone.max' => 'Le numéro de téléphone ne doit pas dépasser 255 caractères.',
            'adresse.max' => 'L\'adresse ne doit pas dépasser 255 caractères.',
            'horaires.max' => 'Les horaires ne doivent pas dépasser 255 caractères.',
        ]);

        $footer = Footer::create($validated);

        return redirect()->route('admin.footer.index')
            ->with('success', 'Footer créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Footer $footer)
    {
        $validated = $request->validate([
            'nom_entreprise' => 'required|string|max:255',
            'slogan' => 'required|string|max:255',
            'description' => 'required|string',
            'telephone' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'adresse' => 'required|string|max:255',
            'horaires' => 'required|string|max:255',
            'liens_services' => 'required|array|min:1',
            'liens_services.*' => 'required|string|max:255',
        ], [
            // Messages pour les champs requis
            'nom_entreprise.required' => 'Le nom de l\'entreprise est obligatoire.',
            'slogan.required' => 'Le slogan est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'telephone.required' => 'Le numéro de téléphone est obligatoire.',
            'email.required' => 'L\'adresse email est obligatoire.',
            'adresse.required' => 'L\'adresse est obligatoire.',
            'horaires.required' => 'Les horaires sont obligatoires.',

            // Messages pour les formats
            'email.email' => 'L\'adresse email doit être valide.',
            'email.max' => 'L\'adresse email ne doit pas dépasser 255 caractères.',

            // Messages pour les tableaux
            'liens_services.required' => 'Au moins un service doit être spécifié.',
            'liens_services.array' => 'Les services doivent être sous forme de liste.',
            'liens_services.min' => 'Au moins un service doit être spécifié.',
            'liens_services.*.required' => 'Chaque service doit avoir un nom.',
            'liens_services.*.string' => 'Chaque service doit être du texte.',
            'liens_services.*.max' => 'Le nom d\'un service ne doit pas dépasser 255 caractères.',

            // Messages pour les longueurs maximales
            'nom_entreprise.max' => 'Le nom de l\'entreprise ne doit pas dépasser 255 caractères.',
            'slogan.max' => 'Le slogan ne doit pas dépasser 255 caractères.',
            'telephone.max' => 'Le numéro de téléphone ne doit pas dépasser 255 caractères.',
            'adresse.max' => 'L\'adresse ne doit pas dépasser 255 caractères.',
            'horaires.max' => 'Les horaires ne doivent pas dépasser 255 caractères.',
        ]);

        $footer->update($validated);

        return redirect()->route('admin.footer.index')
            ->with('success', 'Footer modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Footer $footer)
    {
        $footer->delete();

        return redirect()->route('admin.footer.index')
            ->with('success', 'Footer supprimé avec succès.');
    }
}
