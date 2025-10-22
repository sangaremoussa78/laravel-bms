<?php

namespace App\Http\Controllers;

use App\Models\Diaporama;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class DiaporamaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 10); // 10 éléments par page par défaut
        $slides = Diaporama::latest()->paginate($perPage);

        return Inertia::render('admin/diaporama', [
            'slides' => $slides,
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
            'titre' => 'required|string|max:255',
            'text_evidence' => 'required|string|max:255',
            'description' => 'required|string',
            'button1_text' => 'required|string|max:255',
            'button2_text' => 'required|string|max:255',
            'is_active' => 'required|boolean',
        ], [
            'image.required' => 'L\'image est obligatoire.',
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'text_evidence.required' => 'Le texte en évidence est obligatoire.',
            'text_evidence.string' => 'Le texte en évidence doit être une chaîne de caractères.',
            'text_evidence.max' => 'Le texte en évidence ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'button1_text.required' => 'Le texte du bouton 1 est obligatoire.',
            'button1_text.string' => 'Le texte du bouton 1 doit être une chaîne de caractères.',
            'button1_text.max' => 'Le texte du bouton 1 ne doit pas dépasser 255 caractères.',
            'button2_text.required' => 'Le texte du bouton 2 est obligatoire.',
            'button2_text.string' => 'Le texte du bouton 2 doit être une chaîne de caractères.',
            'button2_text.max' => 'Le texte du bouton 2 ne doit pas dépasser 255 caractères.',
            'is_active.required' => 'Le statut actif/inactif est obligatoire.',
            'is_active.boolean' => 'Le statut doit être vrai ou faux.',
        ]);

        // Handle image upload to public directory
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/diaporamas');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Generate unique filename
            $filename = 'slide_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            // Stocker le chemin relatif
            $validated['image'] = 'admin/diaporamas/' . $filename;
        }

        $slide = Diaporama::create($validated);

        return redirect()->route('admin.diaporama.index')
            ->with('success', 'Slide créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Diaporama $diaporama)
    {
        $validated = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'titre' => 'required|string|max:255',
            'text_evidence' => 'required|string|max:255',
            'description' => 'required|string',
            'button1_text' => 'required|string|max:255',
            'button2_text' => 'required|string|max:255',
            'is_active' => 'required|boolean',
        ], [
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'text_evidence.required' => 'Le texte en évidence est obligatoire.',
            'text_evidence.string' => 'Le texte en évidence doit être une chaîne de caractères.',
            'text_evidence.max' => 'Le texte en évidence ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'button1_text.required' => 'Le texte du bouton 1 est obligatoire.',
            'button1_text.string' => 'Le texte du bouton 1 doit être une chaîne de caractères.',
            'button1_text.max' => 'Le texte du bouton 1 ne doit pas dépasser 255 caractères.',
            'button2_text.required' => 'Le texte du bouton 2 est obligatoire.',
            'button2_text.string' => 'Le texte du bouton 2 doit être une chaîne de caractères.',
            'button2_text.max' => 'Le texte du bouton 2 ne doit pas dépasser 255 caractères.',
            'is_active.required' => 'Le statut actif/inactif est obligatoire.',
            'is_active.boolean' => 'Le statut doit être vrai ou faux.',
        ]);

        // Handle image upload if a new image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/diaporamas');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Delete old image if it exists
            if ($diaporama->image && File::exists(public_path($diaporama->image))) {
                File::delete(public_path($diaporama->image));
            }

            // Generate unique filename
            $filename = 'slide_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            $validated['image'] = 'admin/diaporamas/' . $filename;
        } else {
            // Keep the existing image if no new one is uploaded
            $validated['image'] = $diaporama->image;
        }

        $diaporama->update($validated);

        return redirect()->route('admin.diaporama.index')
            ->with('success', 'Slide modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Diaporama $diaporama)
    {
        // Delete image file
        if ($diaporama->image && File::exists(public_path($diaporama->image))) {
            File::delete(public_path($diaporama->image));
        }

        $diaporama->delete();

        return redirect()->route('admin.diaporama.index')
            ->with('success', 'Slide supprimé avec succès.');
    }

    /**
     * Toggle active status
     */
    public function toggleActive(Diaporama $diaporama)
    {
        $diaporama->update([
            'is_active' => !$diaporama->is_active
        ]);

        $status = $diaporama->is_active ? 'activé' : 'désactivé';

        return redirect()->route('admin.diaporama.index')
            ->with('success', "Slide {$status} avec succès.");
    }
}
