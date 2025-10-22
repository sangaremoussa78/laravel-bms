<?php

namespace App\Http\Controllers;

use App\Models\VideoSection;
use Illuminate\Http\Request;
use Inertia\Inertia;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class VideoSectionController extends Controller
{
    public function index()
    {
        $videoSections = VideoSection::latest()->get();

        return Inertia::render('admin/video-sections/video-sections', [
            'videoSections' => $videoSections
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'video_url' => 'required|url',
            'video_public_id' => 'required|string',
            'poster_url' => 'nullable|url',
            'poster_public_id' => 'nullable|string',
            'titre_principal' => 'required|string|max:255',
            'sous_titre' => 'required|string|max:255',
            'description' => 'required|string',
            'statistique_entreprises' => 'required|string|max:50',
            'lecture_automatique' => 'required|boolean',
            'son_par_defaut' => 'required|boolean',
        ], [
            'video_url.required' => 'L\'URL de la vidéo est obligatoire.',
            'video_url.url' => 'L\'URL de la vidéo doit être une URL valide.',
            'video_public_id.required' => 'L\'ID public de la vidéo est obligatoire.',
            'poster_url.url' => 'L\'URL du poster doit être une URL valide.',
            'titre_principal.required' => 'Le titre principal est obligatoire.',
            'sous_titre.required' => 'Le sous-titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'statistique_entreprises.required' => 'La statistique entreprises est obligatoire.',
        ]);

        try {
            $videoSection = VideoSection::create($validated);

            return redirect()->route('admin.video-sections.index')
                ->with('success', 'Section vidéo créée avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->withErrors(['video' => 'Erreur lors de la création: ' . $e->getMessage()])
                ->withInput();
        }
    }

    public function update(Request $request, VideoSection $videoSection)
    {
        $validated = $request->validate([
            'video_url' => 'nullable|url',
            'video_public_id' => 'nullable|string',
            'poster_url' => 'nullable|url',
            'poster_public_id' => 'nullable|string',
            'titre_principal' => 'required|string|max:255',
            'sous_titre' => 'required|string|max:255',
            'description' => 'required|string',
            'statistique_entreprises' => 'required|string|max:50',
            'lecture_automatique' => 'required|boolean',
            'son_par_defaut' => 'required|boolean',
        ], [
            'video_url.url' => 'L\'URL de la vidéo doit être une URL valide.',
            'poster_url.url' => 'L\'URL du poster doit être une URL valide.',
            'titre_principal.required' => 'Le titre principal est obligatoire.',
            'sous_titre.required' => 'Le sous-titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'statistique_entreprises.required' => 'La statistique entreprises est obligatoire.',
        ]);

        try {
            // Garder les anciennes valeurs si non fournies
            if (!$request->has('video_url')) {
                $validated['video_url'] = $videoSection->video_url;
                $validated['video_public_id'] = $videoSection->video_public_id;
            }
            if (!$request->has('poster_url')) {
                $validated['poster_url'] = $videoSection->poster_url;
                $validated['poster_public_id'] = $videoSection->poster_public_id;
            }

            $videoSection->update($validated);

            return redirect()->route('admin.video-sections.index')
                ->with('success', 'Section vidéo modifiée avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->withErrors(['video' => 'Erreur lors de la modification: ' . $e->getMessage()])
                ->withInput();
        }
    }

    public function destroy(VideoSection $videoSection)
    {
        try {
            // Supprimer les fichiers de Cloudinary
            if ($videoSection->video_public_id) {
                Cloudinary::destroy($videoSection->video_public_id, [
                    'resource_type' => 'video'
                ]);
            }
            if ($videoSection->poster_public_id) {
                Cloudinary::destroy($videoSection->poster_public_id);
            }

            // Supprimer l'enregistrement de la base de données
            $videoSection->delete();

            return redirect()->route('admin.video-sections.index')
                ->with('success', 'Section vidéo supprimée avec succès.');

        } catch (\Exception $e) {
            return redirect()->route('admin.video-sections.index')
                ->with('error', 'Erreur lors de la suppression: ' . $e->getMessage());
        }
    }
}
