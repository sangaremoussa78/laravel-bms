<?php

namespace App\Http\Controllers;

use App\Models\Equipement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class EquipementController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 10);
        $equipements = Equipement::latest()->paginate($perPage);

        return Inertia::render('admin/equipements/equipements', [
            'equipements' => $equipements,
            'filters' => $request->only(['perPage'])
        ]);
    }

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
            'description.required' => 'La description est obligatoire.',
            'caracteristiques.required' => 'Au moins une caractéristique est obligatoire.',
            'avantages.required' => 'Au moins un avantage est obligatoire.',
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

            // CORRECTION : Utiliser le même chemin cohérent
            $validated['image'] = 'admin/equipementsImages/' . $filename;
        }

        // Convertir les tableaux en JSON
        $validated['caracteristiques'] = json_encode($validated['caracteristiques']);
        $validated['avantages'] = json_encode($validated['avantages']);

        $equipement = Equipement::create($validated);

        return redirect()->route('admin.equipements.index')
            ->with('success', 'Équipement créé avec succès.');
    }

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
            'description.required' => 'La description est obligatoire.',
            'caracteristiques.required' => 'Au moins une caractéristique est obligatoire.',
            'avantages.required' => 'Au moins un avantage est obligatoire.',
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

            // CORRECTION : Utiliser le même chemin cohérent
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
