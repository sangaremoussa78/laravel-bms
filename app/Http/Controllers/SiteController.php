<?php

namespace App\Http\Controllers;

use App\Models\Site;
use App\Models\Client;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SiteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);

        $sites = Site::with('client')
                    ->latest()
                    ->paginate($perPage);

        $clients = Client::orderBy('nom')->get(['id', 'nom', 'titre', 'entreprise']);

        return Inertia::render('admin/sites/sites', [
            'sites' => $sites,
            'clients' => $clients,
            'filters' => [
                'perPage' => (int) $perPage
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'client_id' => 'required|exists:clients,id',
            'commentaire' => 'nullable|string',
        ], [
            'nom.required' => 'Le nom du site est obligatoire.',
            'nom.string' => 'Le nom doit être du texte.',
            'nom.max' => 'Le nom ne doit pas dépasser 255 caractères.',
            'client_id.required' => 'Le client est obligatoire.',
            'client_id.exists' => 'Le client sélectionné est invalide.',
        ]);

        Site::create($validated);

        return redirect()->route('admin.sites.index')
            ->with('success', 'Site créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Site $site)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'client_id' => 'required|exists:clients,id',
            'commentaire' => 'nullable|string',
        ], [
            'nom.required' => 'Le nom du site est obligatoire.',
            'nom.string' => 'Le nom doit être du texte.',
            'nom.max' => 'Le nom ne doit pas dépasser 255 caractères.',
            'client_id.required' => 'Le client est obligatoire.',
            'client_id.exists' => 'Le client sélectionné est invalide.',
        ]);

        $site->update($validated);

        return redirect()->route('admin.sites.index')
            ->with('success', 'Site modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Site $site)
    {
        $site->delete();

        return redirect()->route('admin.sites.index')
            ->with('success', 'Site supprimé avec succès.');
    }
}
