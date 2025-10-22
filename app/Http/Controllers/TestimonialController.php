<?php

namespace App\Http\Controllers;

use App\Models\Testimonial;
use App\Models\Client;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TestimonialController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);

        $testimonials = Testimonial::with('client')->latest()->paginate($perPage);
        $clients = Client::all(); // Pour le formulaire de sélection

        return Inertia::render('admin/testimonials/testimonials', [
            'testimonials' => $testimonials,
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
            'client_id' => 'required|exists:clients,id',
            'rating' => 'required|integer|min:1|max:5',
            'text' => 'required|string',
            'resultats' => 'required|array|min:1',
            'resultats.*' => 'required|string|max:255',
            'duree' => 'required|string|max:255'
        ], [
            'client_id.required' => 'La sélection d\'un client est obligatoire.',
            'client_id.exists' => 'Le client sélectionné n\'existe pas.',
            'rating.required' => 'La note est obligatoire.',
            'rating.integer' => 'La note doit être un nombre entier.',
            'rating.min' => 'La note doit être au moins de 1.',
            'rating.max' => 'La note ne peut pas dépasser 5.',
            'text.required' => 'Le texte du témoignage est obligatoire.',
            'text.string' => 'Le texte du témoignage doit être du texte.',
            'resultats.required' => 'Au moins un résultat est obligatoire.',
            'resultats.array' => 'Les résultats doivent être un tableau.',
            'resultats.min' => 'Au moins un résultat est requis.',
            'resultats.*.required' => 'Chaque résultat doit avoir un contenu.',
            'resultats.*.string' => 'Chaque résultat doit être du texte.',
            'resultats.*.max' => 'Chaque résultat ne doit pas dépasser 255 caractères.',
            'duree.required' => 'La durée est obligatoire.',
            'duree.string' => 'La durée doit être du texte.',
            'duree.max' => 'La durée ne doit pas dépasser 255 caractères.',
        ]);

        $testimonial = Testimonial::create($validated);

        return redirect()->route('admin.testimonials.index')
            ->with('success', 'Témoignage créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Testimonial $testimonial)
    {
        $validated = $request->validate([
            'client_id' => 'required|exists:clients,id',
            'rating' => 'required|integer|min:1|max:5',
            'text' => 'required|string',
            'resultats' => 'required|array|min:1',
            'resultats.*' => 'required|string|max:255',
            'duree' => 'required|string|max:255'
        ], [
            'client_id.required' => 'La sélection d\'un client est obligatoire.',
            'client_id.exists' => 'Le client sélectionné n\'existe pas.',
            'rating.required' => 'La note est obligatoire.',
            'rating.integer' => 'La note doit être un nombre entier.',
            'rating.min' => 'La note doit être au moins de 1.',
            'rating.max' => 'La note ne peut pas dépasser 5.',
            'text.required' => 'Le texte du témoignage est obligatoire.',
            'text.string' => 'Le texte du témoignage doit être du texte.',
            'resultats.required' => 'Au moins un résultat est obligatoire.',
            'resultats.array' => 'Les résultats doivent être un tableau.',
            'resultats.min' => 'Au moins un résultat est requis.',
            'resultats.*.required' => 'Chaque résultat doit avoir un contenu.',
            'resultats.*.string' => 'Chaque résultat doit être du texte.',
            'resultats.*.max' => 'Chaque résultat ne doit pas dépasser 255 caractères.',
            'duree.required' => 'La durée est obligatoire.',
            'duree.string' => 'La durée doit être du texte.',
            'duree.max' => 'La durée ne doit pas dépasser 255 caractères.',
        ]);

        $testimonial->update($validated);

        return redirect()->route('admin.testimonials.index')
            ->with('success', 'Témoignage modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Testimonial $testimonial)
    {
        $testimonial->delete();

        return redirect()->route('admin.testimonials.index')
            ->with('success', 'Témoignage supprimé avec succès.');
    }
}
