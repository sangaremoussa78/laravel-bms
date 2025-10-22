<?php

namespace App\Http\Controllers;

use App\Models\Annexe;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnnexeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);

        $annexes = Annexe::latest()->paginate($perPage);

        return Inertia::render('admin/annexes/annexes', [
            'annexes' => $annexes,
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
            'ville' => 'required|string|max:255',
            'adresse' => 'required|string',
            'telephone' => 'required|string|max:255',
            'manager' => 'required|string|max:255',
            'heures' => 'required|string|max:255',
            'color' => 'required|string|max:255',
            'urgence_24h' => 'boolean'
        ], [
            'nom.required' => 'Le nom de l\'annexe est obligatoire.',
            'nom.string' => 'Le nom de l\'annexe doit être du texte.',
            'nom.max' => 'Le nom de l\'annexe ne doit pas dépasser 255 caractères.',
            'ville.required' => 'La ville est obligatoire.',
            'ville.string' => 'La ville doit être du texte.',
            'ville.max' => 'La ville ne doit pas dépasser 255 caractères.',
            'adresse.required' => 'L\'adresse est obligatoire.',
            'adresse.string' => 'L\'adresse doit être du texte.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'telephone.string' => 'Le téléphone doit être du texte.',
            'telephone.max' => 'Le téléphone ne doit pas dépasser 255 caractères.',
            'manager.required' => 'Le manager est obligatoire.',
            'manager.string' => 'Le manager doit être du texte.',
            'manager.max' => 'Le manager ne doit pas dépasser 255 caractères.',
            'heures.required' => 'Les horaires sont obligatoires.',
            'heures.string' => 'Les horaires doivent être du texte.',
            'heures.max' => 'Les horaires ne doivent pas dépasser 255 caractères.',
            'color.required' => 'La couleur est obligatoire.',
            'color.string' => 'La couleur doit être du texte.',
            'color.max' => 'La couleur ne doit pas dépasser 255 caractères.',
            'urgence_24h.boolean' => 'Le champ urgence 24h doit être vrai ou faux.',
        ]);

        $annexe = Annexe::create($validated);

        return redirect()->route('admin.annexes.index')
            ->with('success', 'Annexe créée avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Annexe $annexe)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'ville' => 'required|string|max:255',
            'adresse' => 'required|string',
            'telephone' => 'required|string|max:255',
            'manager' => 'required|string|max:255',
            'heures' => 'required|string|max:255',
            'color' => 'required|string|max:255',
            'urgence_24h' => 'boolean'
        ], [
            'nom.required' => 'Le nom de l\'annexe est obligatoire.',
            'nom.string' => 'Le nom de l\'annexe doit être du texte.',
            'nom.max' => 'Le nom de l\'annexe ne doit pas dépasser 255 caractères.',
            'ville.required' => 'La ville est obligatoire.',
            'ville.string' => 'La ville doit être du texte.',
            'ville.max' => 'La ville ne doit pas dépasser 255 caractères.',
            'adresse.required' => 'L\'adresse est obligatoire.',
            'adresse.string' => 'L\'adresse doit être du texte.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'telephone.string' => 'Le téléphone doit être du texte.',
            'telephone.max' => 'Le téléphone ne doit pas dépasser 255 caractères.',
            'manager.required' => 'Le manager est obligatoire.',
            'manager.string' => 'Le manager doit être du texte.',
            'manager.max' => 'Le manager ne doit pas dépasser 255 caractères.',
            'heures.required' => 'Les horaires sont obligatoires.',
            'heures.string' => 'Les horaires doivent être du texte.',
            'heures.max' => 'Les horaires ne doivent pas dépasser 255 caractères.',
            'color.required' => 'La couleur est obligatoire.',
            'color.string' => 'La couleur doit être du texte.',
            'color.max' => 'La couleur ne doit pas dépasser 255 caractères.',
            'urgence_24h.boolean' => 'Le champ urgence 24h doit être vrai ou faux.',
        ]);

        $annexe->update($validated);

        return redirect()->route('admin.annexes.index')
            ->with('success', 'Annexe modifiée avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Annexe $annexe)
    {
        $annexe->delete();

        return redirect()->route('admin.annexes.index')
            ->with('success', 'Annexe supprimée avec succès.');
    }
}
