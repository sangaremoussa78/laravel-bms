<?php

namespace App\Http\Controllers;

use App\Models\Mission;
use App\Models\About;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class MissionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $missions = Mission::with('about')->latest()->get();

        return Inertia::render('admin/missions', [
            'missions' => $missions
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
             'description2' => 'required|string',

            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'stats' => 'required|string|max:255',
            'gradient_from' => 'nullable|string|max:50',
            'gradient_to' => 'nullable|string|max:50',
            'features' => 'required|array|min:1',
            'features.*' => 'required|string|max:255',
            'order' => 'required|integer|min:0',
            'is_active' => 'required|boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'description2.required' => 'La description2 est obligatoire.',

            'image.required' => 'L\'image est obligatoire.',
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'stats.required' => 'Les statistiques sont obligatoires.',
            'features.required' => 'Au moins une fonctionnalité est obligatoire.',
            'order.required' => 'L\'ordre est obligatoire.',
            'is_active.required' => 'Le statut actif/inactif est obligatoire.',
        ]);

        // Handle image upload to public directory
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/missions');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Generate unique filename
            $filename = 'mission_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            // Stocker le chemin relatif
            $validated['image'] = 'admin/missions/' . $filename;
        }

        $mission = Mission::create($validated);

        return redirect()->route('admin.missions.index')
            ->with('success', 'Mission créée avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Mission $mission)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'description2' => 'required|string',

            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'stats' => 'required|string|max:255',
            'gradient_from' => 'nullable|string|max:50',
            'gradient_to' => 'nullable|string|max:50',
            'features' => 'required|array|min:1',
            'features.*' => 'required|string|max:255',
            'order' => 'required|integer|min:0',
            'is_active' => 'required|boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'description2.required' => 'La description2 est obligatoire.',

            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'stats.required' => 'Les statistiques sont obligatoires.',
            'features.required' => 'Au moins une fonctionnalité est obligatoire.',
            'order.required' => 'L\'ordre est obligatoire.',
            'is_active.required' => 'Le statut actif/inactif est obligatoire.',
        ]);

        // Handle image upload if a new image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/missions');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Delete old image if it exists
            if ($mission->image && File::exists(public_path($mission->image))) {
                File::delete(public_path($mission->image));
            }

            // Generate unique filename
            $filename = 'mission_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            $validated['image'] = 'admin/missions/' . $filename;
        } else {
            // Keep the existing image if no new one is uploaded
            $validated['image'] = $mission->image;
        }

        $mission->update($validated);

        return redirect()->route('admin.missions.index')
            ->with('success', 'Mission modifiée avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Mission $mission)
    {
        // Delete image file
        if ($mission->image && File::exists(public_path($mission->image))) {
            File::delete(public_path($mission->image));
        }

        $mission->delete();

        return redirect()->route('admin.missions.index')
            ->with('success', 'Mission supprimée avec succès.');
    }

    /**
     * Toggle active status
     */
    public function toggleActive(Mission $mission)
    {
        $mission->update([
            'is_active' => !$mission->is_active
        ]);

        $status = $mission->is_active ? 'activée' : 'désactivée';

        return redirect()->route('admin.missions.index')
            ->with('success', "Mission {$status} avec succès.");
    }
}
