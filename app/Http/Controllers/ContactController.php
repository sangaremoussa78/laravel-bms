<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ContactController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);

        $contacts = Contact::ordonne()->paginate($perPage);

        return Inertia::render('admin/contacts/contacts', [
            'contacts' => $contacts,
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
            'titre' => 'required|string|max:255',
            'details' => 'required|string',
            'ville' => 'required|string|max:255',
            'horaires' => 'required|string|max:255',
            'description' => 'required|string',
            'couleur' => 'required|string|max:255',
            'ordre' => 'integer'
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être du texte.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'details.required' => 'Les détails sont obligatoires.',
            'details.string' => 'Les détails doivent être du texte.',
            'ville.required' => 'La ville est obligatoire.',
            'ville.string' => 'La ville doit être du texte.',
            'ville.max' => 'La ville ne doit pas dépasser 255 caractères.',
            'horaires.required' => 'Les horaires sont obligatoires.',
            'horaires.string' => 'Les horaires doivent être du texte.',
            'horaires.max' => 'Les horaires ne doivent pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être du texte.',
            'couleur.required' => 'La couleur est obligatoire.',
            'couleur.string' => 'La couleur doit être du texte.',
            'couleur.max' => 'La couleur ne doit pas dépasser 255 caractères.',
            'ordre.integer' => 'L\'ordre doit être un nombre entier.',
        ]);

        $contact = Contact::create($validated);

        return redirect()->route('admin.contacts.index')
            ->with('success', 'Contact créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Contact $contact)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'details' => 'required|string',
            'ville' => 'required|string|max:255',
            'horaires' => 'required|string|max:255',
            'description' => 'required|string',
            'couleur' => 'required|string|max:255',
            'ordre' => 'integer'
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être du texte.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'details.required' => 'Les détails sont obligatoires.',
            'details.string' => 'Les détails doivent être du texte.',
            'ville.required' => 'La ville est obligatoire.',
            'ville.string' => 'La ville doit être du texte.',
            'ville.max' => 'La ville ne doit pas dépasser 255 caractères.',
            'horaires.required' => 'Les horaires sont obligatoires.',
            'horaires.string' => 'Les horaires doivent être du texte.',
            'horaires.max' => 'Les horaires ne doivent pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être du texte.',
            'couleur.required' => 'La couleur est obligatoire.',
            'couleur.string' => 'La couleur doit être du texte.',
            'couleur.max' => 'La couleur ne doit pas dépasser 255 caractères.',
            'ordre.integer' => 'L\'ordre doit être un nombre entier.',
        ]);

        $contact->update($validated);

        return redirect()->route('admin.contacts.index')
            ->with('success', 'Contact modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Contact $contact)
    {
        $contact->delete();

        return redirect()->route('admin.contacts.index')
            ->with('success', 'Contact supprimé avec succès.');
    }
}
