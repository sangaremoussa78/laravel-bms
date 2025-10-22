<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Pagination avec 10 éléments par page
        $services = Service::latest()->paginate(10);

        return Inertia::render('admin/services/services', [
            'services' => $services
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
            'fonctionalites' => 'required|array|min:1',
            'fonctionalites.*' => 'required|string|max:255',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',

            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',

            'fonctionalites.required' => 'Au moins une fonctionnalité est obligatoire.',
            'fonctionalites.array' => 'Les fonctionnalités doivent être un tableau.',
            'fonctionalites.min' => 'Au moins une fonctionnalité est requise.',

            'fonctionalites.*.required' => 'Chaque fonctionnalité doit avoir un contenu.',
            'fonctionalites.*.string' => 'Chaque fonctionnalité doit être du texte.',
            'fonctionalites.*.max' => 'Chaque fonctionnalité ne doit pas dépasser 255 caractères.',
        ]);

        try {
            // Convertir le tableau des fonctionnalités en JSON
            $validated['fonctionalites'] = json_encode($validated['fonctionalites']);

            $service = Service::create($validated);

            return redirect()->route('admin.services.index')
                ->with('success', 'Service créé avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la création du service. Veuillez réessayer.')
                ->withInput();
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Service $service)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'fonctionalites' => 'required|array|min:1',
            'fonctionalites.*' => 'required|string|max:255',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',

            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',

            'fonctionalites.required' => 'Au moins une fonctionnalité est obligatoire.',
            'fonctionalites.array' => 'Les fonctionnalités doivent être un tableau.',
            'fonctionalites.min' => 'Au moins une fonctionnalité est requise.',

            'fonctionalites.*.required' => 'Chaque fonctionnalité doit avoir un contenu.',
            'fonctionalites.*.string' => 'Chaque fonctionnalité doit être du texte.',
            'fonctionalites.*.max' => 'Chaque fonctionnalité ne doit pas dépasser 255 caractères.',
        ]);

        try {
            // Convertir le tableau des fonctionnalités en JSON
            $validated['fonctionalites'] = json_encode($validated['fonctionalites']);

            $service->update($validated);

            return redirect()->route('admin.services.index')
                ->with('success', 'Service modifié avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la modification du service. Veuillez réessayer.')
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Service $service)
    {
        try {
            $service->delete();

            return redirect()->route('admin.services.index')
                ->with('success', 'Service supprimé avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la suppression du service. Veuillez réessayer.');
        }
    }
}
