<?php

namespace App\Http\Controllers;

use App\Models\Equipement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class EquipementsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 10); // 10 éléments par page par défaut
        $equipements = Equipement::latest()->paginate($perPage);

        // Décoder manuellement les JSON si nécessaire
        $equipements->getCollection()->transform(function ($equipement) {
            if (is_string($equipement->caracteristiques)) {
                $equipement->caracteristiques = json_decode($equipement->caracteristiques, true);
            }
            if (is_string($equipement->avantages)) {
                $equipement->avantages = json_decode($equipement->avantages, true);
            }
            return $equipement;
        });

        return Inertia::render('admin/equipements/equipements', [
            'equipements' => $equipements,
            'filters' => $request->only(['perPage'])
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'nom' => 'required|string|max:255',
            'description' => 'required|string',
            'caracteristiques' => 'required|array|min:1',
            'caracteristiques.*' => 'required|string|max:255',
            'avantages' => 'required|array|min:1',
            'avantages.*' => 'required|string|max:255',
        ], [
            'image.required' => 'L\'image est obligatoire.',
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'nom.required' => 'Le nom est obligatoire.',
            'nom.string' => 'Le nom doit être une chaîne de caractères.',
            'nom.max' => 'Le nom ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'caracteristiques.required' => 'Au moins une caractéristique est obligatoire.',
            'caracteristiques.array' => 'Les caractéristiques doivent être un tableau.',
            'caracteristiques.min' => 'Au moins une caractéristique est obligatoire.',
            'caracteristiques.*.required' => 'Chaque caractéristique est obligatoire.',
            'caracteristiques.*.string' => 'Chaque caractéristique doit être une chaîne de caractères.',
            'caracteristiques.*.max' => 'Chaque caractéristique ne doit pas dépasser 255 caractères.',
            'avantages.required' => 'Au moins un avantage est obligatoire.',
            'avantages.array' => 'Les avantages doivent être un tableau.',
            'avantages.min' => 'Au moins un avantage est obligatoire.',
            'avantages.*.required' => 'Chaque avantage est obligatoire.',
            'avantages.*.string' => 'Chaque avantage doit être une chaîne de caractères.',
            'avantages.*.max' => 'Chaque avantage ne doit pas dépasser 255 caractères.',
        ]);

        // Handle image upload to public directory
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/equipementsImages');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Generate unique filename
            $filename = 'equipement_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            // Stocker le chemin relatif
            $validated['image'] = 'admin/equipementsImages/' . $filename;
        }

        // Convertir les tableaux en JSON
        $validated['caracteristiques'] = json_encode($validated['caracteristiques']);
        $validated['avantages'] = json_encode($validated['avantages']);

        $equipement = Equipement::create($validated);

        return redirect()->route('admin.equipements.index')
            ->with('success', 'Équipement créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Equipement $equipement)
    {
        $validated = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'nom' => 'required|string|max:255',
            'description' => 'required|string',
            'caracteristiques' => 'required|array|min:1',
            'caracteristiques.*' => 'required|string|max:255',
            'avantages' => 'required|array|min:1',
            'avantages.*' => 'required|string|max:255',
        ], [
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'nom.required' => 'Le nom est obligatoire.',
            'nom.string' => 'Le nom doit être une chaîne de caractères.',
            'nom.max' => 'Le nom ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'caracteristiques.required' => 'Au moins une caractéristique est obligatoire.',
            'caracteristiques.array' => 'Les caractéristiques doivent être un tableau.',
            'caracteristiques.min' => 'Au moins une caractéristique est obligatoire.',
            'caracteristiques.*.required' => 'Chaque caractéristique est obligatoire.',
            'caracteristiques.*.string' => 'Chaque caractéristique doit être une chaîne de caractères.',
            'caracteristiques.*.max' => 'Chaque caractéristique ne doit pas dépasser 255 caractères.',
            'avantages.required' => 'Au moins un avantage est obligatoire.',
            'avantages.array' => 'Les avantages doivent être un tableau.',
            'avantages.min' => 'Au moins un avantage est obligatoire.',
            'avantages.*.required' => 'Chaque avantage est obligatoire.',
            'avantages.*.string' => 'Chaque avantage doit être une chaîne de caractères.',
            'avantages.*.max' => 'Chaque avantage ne doit pas dépasser 255 caractères.',
        ]);

        // Handle image upload if a new image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/equipementsImages');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Delete old image if it exists
            if ($equipement->image && File::exists(public_path($equipement->image))) {
                File::delete(public_path($equipement->image));
            }

            // Generate unique filename
            $filename = 'equipement_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            $validated['image'] = 'admin/equipementsImages/' . $filename;
        } else {
            // Keep the existing image if no new one is uploaded
            $validated['image'] = $equipement->image;
        }

        // Convertir les tableaux en JSON
        $validated['caracteristiques'] = json_encode($validated['caracteristiques']);
        $validated['avantages'] = json_encode($validated['avantages']);

        $equipement->update($validated);

        return redirect()->route('admin.equipements.index')
            ->with('success', 'Équipement modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Equipement $equipement)
    {
        // Delete image file
        if ($equipement->image && File::exists(public_path($equipement->image))) {
            File::delete(public_path($equipement->image));
        }

        $equipement->delete();

        return redirect()->route('admin.equipements.index')
            ->with('success', 'Équipement supprimé avec succès.');
    }
}
