<?php

namespace App\Http\Controllers;

use App\Models\SecretariatMembre;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class SecretariatMembreController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 10);
        $membres = SecretariatMembre::latest()->paginate($perPage);

        return Inertia::render('admin/secretariats/secretariat-membres', [
            'membres' => $membres,
            'filters' => $request->only(['perPage'])
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'titre' => 'required|string|max:255',
            'fonctions' => 'required|array|min:1',
            'fonctions.*' => 'required|string|max:255',
            'competences' => 'required|array|min:1',
            'competences.*' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'telephone' => 'required|string|max:20',
            'couleur_gradient' => 'required|string|max:255',
            'couleur_badge' => 'required|string|max:255',
            'horaires' => 'required|string|max:255',
            'localisation' => 'required|string|max:255',
            'ordre_affichage' => 'required|integer|min:0',
            'est_actif' => 'required|boolean',
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prénom est obligatoire.',
            'titre.required' => 'Le titre est obligatoire.',
            'fonctions.required' => 'Au moins une fonction est requise.',
            'fonctions.*.required' => 'Chaque fonction doit être renseignée.',
            'competences.required' => 'Au moins une compétence est requise.',
            'competences.*.required' => 'Chaque compétence doit être renseignée.',
            'email.required' => 'L\'email est obligatoire.',
            'email.email' => 'L\'email doit être valide.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'couleur_gradient.required' => 'La couleur de gradient est obligatoire.',
            'couleur_badge.required' => 'La couleur de badge est obligatoire.',
            'horaires.required' => 'Les horaires sont obligatoires.',
            'localisation.required' => 'La localisation est obligatoire.',
            'ordre_affichage.required' => 'L\'ordre d\'affichage est obligatoire.',
            'est_actif.required' => 'Le statut actif/inactif est obligatoire.',
        ]);

        // Handle image upload to public directory
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/secretariat-membres');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Generate unique filename
            $filename = 'membre_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            // Stocker le chemin relatif
            $validated['image'] = 'admin/secretariat-membres/' . $filename;
        } else {
            $validated['image'] = null;
        }

        $membre = SecretariatMembre::create($validated);

        return redirect()->route('admin.secretariat-membres.index')
            ->with('success', 'Membre créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, SecretariatMembre $secretariatMembre)
    {
        $validated = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'titre' => 'required|string|max:255',
            'fonctions' => 'required|array|min:1',
            'fonctions.*' => 'required|string|max:255',
            'competences' => 'required|array|min:1',
            'competences.*' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'telephone' => 'required|string|max:20',
            'couleur_gradient' => 'required|string|max:255',
            'couleur_badge' => 'required|string|max:255',
            'horaires' => 'required|string|max:255',
            'localisation' => 'required|string|max:255',
            'ordre_affichage' => 'required|integer|min:0',
            'est_actif' => 'required|boolean',
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prénom est obligatoire.',
            'titre.required' => 'Le titre est obligatoire.',
            'fonctions.required' => 'Au moins une fonction est requise.',
            'fonctions.*.required' => 'Chaque fonction doit être renseignée.',
            'competences.required' => 'Au moins une compétence est requise.',
            'competences.*.required' => 'Chaque compétence doit être renseignée.',
            'email.required' => 'L\'email est obligatoire.',
            'email.email' => 'L\'email doit être valide.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'couleur_gradient.required' => 'La couleur de gradient est obligatoire.',
            'couleur_badge.required' => 'La couleur de badge est obligatoire.',
            'horaires.required' => 'Les horaires sont obligatoires.',
            'localisation.required' => 'La localisation est obligatoire.',
            'ordre_affichage.required' => 'L\'ordre d\'affichage est obligatoire.',
            'est_actif.required' => 'Le statut actif/inactif est obligatoire.',
        ]);

        // Handle image upload if a new image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/secretariat-membres');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Delete old image if it exists
            if ($secretariatMembre->image && File::exists(public_path($secretariatMembre->image))) {
                File::delete(public_path($secretariatMembre->image));
            }

            // Generate unique filename
            $filename = 'membre_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            $validated['image'] = 'admin/secretariat-membres/' . $filename;
        } else {
            // Keep the existing image if no new one is uploaded
            $validated['image'] = $secretariatMembre->image;
        }

        $secretariatMembre->update($validated);

        return redirect()->route('admin.secretariat-membres.index')
            ->with('success', 'Membre modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(SecretariatMembre $secretariatMembre)
    {
        // Delete image file
        if ($secretariatMembre->image && File::exists(public_path($secretariatMembre->image))) {
            File::delete(public_path($secretariatMembre->image));
        }

        $secretariatMembre->delete();

        return redirect()->route('admin.secretariat-membres.index')
            ->with('success', 'Membre supprimé avec succès.');
    }

    /**
     * Toggle active status
     */
    public function toggleActive(SecretariatMembre $secretariatMembre)
    {
        $secretariatMembre->update([
            'est_actif' => !$secretariatMembre->est_actif
        ]);

        $status = $secretariatMembre->est_actif ? 'activé' : 'désactivé';

        return redirect()->route('admin.secretariat-membres.index')
            ->with('success', "Membre {$status} avec succès.");
    }
}
