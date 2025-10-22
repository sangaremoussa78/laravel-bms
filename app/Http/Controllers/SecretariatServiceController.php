<?php

namespace App\Http\Controllers;

use App\Models\SecretariatService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SecretariatServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 10);
        $services = SecretariatService::latest()->paginate($perPage);

        return Inertia::render('admin/secretariats/secretariat-services', [
            'services' => $services,
            'filters' => $request->only(['perPage'])
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'details' => 'required|array|min:1',
            'details.*' => 'required|string|max:500',
            'ordre_affichage' => 'required|integer|min:0',
            'est_actif' => 'required|boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'details.required' => 'Au moins un détail est requis.',
            'details.*.required' => 'Chaque détail doit être renseigné.',
            'details.*.max' => 'Chaque détail ne doit pas dépasser 500 caractères.',
            'ordre_affichage.required' => 'L\'ordre d\'affichage est obligatoire.',
            'ordre_affichage.integer' => 'L\'ordre d\'affichage doit être un nombre entier.',
            'ordre_affichage.min' => 'L\'ordre d\'affichage ne peut pas être négatif.',
            'est_actif.required' => 'Le statut actif/inactif est obligatoire.',
            'est_actif.boolean' => 'Le statut doit être vrai ou faux.',
        ]);

        $service = SecretariatService::create($validated);

        return redirect()->route('admin.secretariat-services.index')
            ->with('success', 'Service créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, SecretariatService $secretariatService)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'details' => 'required|array|min:1',
            'details.*' => 'required|string|max:500',
            'ordre_affichage' => 'required|integer|min:0',
            'est_actif' => 'required|boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'details.required' => 'Au moins un détail est requis.',
            'details.*.required' => 'Chaque détail doit être renseigné.',
            'details.*.max' => 'Chaque détail ne doit pas dépasser 500 caractères.',
            'ordre_affichage.required' => 'L\'ordre d\'affichage est obligatoire.',
            'ordre_affichage.integer' => 'L\'ordre d\'affichage doit être un nombre entier.',
            'ordre_affichage.min' => 'L\'ordre d\'affichage ne peut pas être négatif.',
            'est_actif.required' => 'Le statut actif/inactif est obligatoire.',
            'est_actif.boolean' => 'Le statut doit être vrai ou faux.',
        ]);

        $secretariatService->update($validated);

        return redirect()->route('admin.secretariat-services.index')
            ->with('success', 'Service modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(SecretariatService $secretariatService)
    {
        $secretariatService->delete();

        return redirect()->route('admin.secretariat-services.index')
            ->with('success', 'Service supprimé avec succès.');
    }

    /**
     * Toggle active status
     */
    public function toggleActive(SecretariatService $secretariatService)
    {
        $secretariatService->update([
            'est_actif' => !$secretariatService->est_actif
        ]);

        $status = $secretariatService->est_actif ? 'activé' : 'désactivé';

        return redirect()->route('admin.secretariat-services.index')
            ->with('success', "Service {$status} avec succès.");
    }
}
