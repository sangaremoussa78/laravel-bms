<?php

namespace App\Http\Controllers;

use App\Models\About;
use App\Models\Histoire;
use App\Models\Mission;
use App\Models\Gallery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;

class AboutController extends Controller
{
    // ==================== ABOUT SECTION ====================

    /**
     * Display the about section
     */
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 10);
        $abouts = About::latest()->paginate($perPage);

        return Inertia::render('admin/about/about', [
            'abouts' => $abouts,
            'filters' => $request->only(['perPage']),
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    /**
     * Store a newly created about section
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'background_gradient_from' => 'required|string|max:7',
            'background_gradient_via' => 'required|string|max:7',
            'background_gradient_to' => 'required|string|max:7',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'background_gradient_from.required' => 'La couleur de début du dégradé est obligatoire.',
            'background_gradient_from.string' => 'La couleur de début du dégradé doit être une chaîne de caractères.',
            'background_gradient_from.max' => 'La couleur de début du dégradé ne doit pas dépasser 7 caractères.',
            'background_gradient_via.required' => 'La couleur intermédiaire du dégradé est obligatoire.',
            'background_gradient_via.string' => 'La couleur intermédiaire du dégradé doit être une chaîne de caractères.',
            'background_gradient_via.max' => 'La couleur intermédiaire du dégradé ne doit pas dépasser 7 caractères.',
            'background_gradient_to.required' => 'La couleur de fin du dégradé est obligatoire.',
            'background_gradient_to.string' => 'La couleur de fin du dégradé doit être une chaîne de caractères.',
            'background_gradient_to.max' => 'La couleur de fin du dégradé ne doit pas dépasser 7 caractères.',
        ]);

        About::create($validated);

        return redirect()->route('admin.about.index')
            ->with('success', 'Section About créée avec succès.');
    }

    /**
     * Update a specific about section
     */
    public function update(Request $request, About $about)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'background_gradient_from' => 'required|string|max:7',
            'background_gradient_via' => 'required|string|max:7',
            'background_gradient_to' => 'required|string|max:7',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'background_gradient_from.required' => 'La couleur de début du dégradé est obligatoire.',
            'background_gradient_from.string' => 'La couleur de début du dégradé doit être une chaîne de caractères.',
            'background_gradient_from.max' => 'La couleur de début du dégradé ne doit pas dépasser 7 caractères.',
            'background_gradient_via.required' => 'La couleur intermédiaire du dégradé est obligatoire.',
            'background_gradient_via.string' => 'La couleur intermédiaire du dégradé doit être une chaîne de caractères.',
            'background_gradient_via.max' => 'La couleur intermédiaire du dégradé ne doit pas dépasser 7 caractères.',
            'background_gradient_to.required' => 'La couleur de fin du dégradé est obligatoire.',
            'background_gradient_to.string' => 'La couleur de fin du dégradé doit être une chaîne de caractères.',
            'background_gradient_to.max' => 'La couleur de fin du dégradé ne doit pas dépasser 7 caractères.',
        ]);

        $about->update($validated);

        return redirect()->route('admin.about.index')
            ->with('success', 'Section About mise à jour avec succès.');
    }

    /**
     * Remove the specified about section
     */
    public function destroy(About $about)
    {
        $about->delete();

        return redirect()->route('admin.about.index')
            ->with('success', 'Section About supprimée avec succès.');
    }

    // ==================== HISTOIRE SECTION ====================

    /**
     * Display the histoire sections
     */
    public function indexHistoire(Request $request)
    {
        $perPage = $request->input('perPage', 10);
        $histoires = Histoire::with('about')->latest()->paginate($perPage);

        return Inertia::render('admin/about/histoire', [
            'histoires' => $histoires,
            'filters' => $request->only(['perPage']),
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    /**
     * Store a newly created histoire section
     */
    public function storeHistoire(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'soustitre' => 'nullable|string|max:255',
            'content_part1' => 'required|string',
            'content_part2' => 'nullable|string',
            'gradient_from' => 'required|string|max:7',
            'gradient_to' => 'required|string|max:7',
            'content_gradient_from' => 'required|string|max:7',
            'content_gradient_to' => 'required|string|max:7',
            'show_timeline' => 'boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'soustitre.string' => 'Le sous-titre doit être une chaîne de caractères.',
            'soustitre.max' => 'Le sous-titre ne doit pas dépasser 255 caractères.',
            'content_part1.required' => 'La première partie du contenu est obligatoire.',
            'content_part1.string' => 'La première partie du contenu doit être une chaîne de caractères.',
            'content_part2.string' => 'La deuxième partie du contenu doit être une chaîne de caractères.',
            'gradient_from.required' => 'La couleur de début du dégradé est obligatoire.',
            'gradient_from.string' => 'La couleur de début du dégradé doit être une chaîne de caractères.',
            'gradient_from.max' => 'La couleur de début du dégradé ne doit pas dépasser 7 caractères.',
            'gradient_to.required' => 'La couleur de fin du dégradé est obligatoire.',
            'gradient_to.string' => 'La couleur de fin du dégradé doit être une chaîne de caractères.',
            'gradient_to.max' => 'La couleur de fin du dégradé ne doit pas dépasser 7 caractères.',
            'content_gradient_from.required' => 'La couleur de début du dégradé du contenu est obligatoire.',
            'content_gradient_from.string' => 'La couleur de début du dégradé du contenu doit être une chaîne de caractères.',
            'content_gradient_from.max' => 'La couleur de début du dégradé du contenu ne doit pas dépasser 7 caractères.',
            'content_gradient_to.required' => 'La couleur de fin du dégradé du contenu est obligatoire.',
            'content_gradient_to.string' => 'La couleur de fin du dégradé du contenu doit être une chaîne de caractères.',
            'content_gradient_to.max' => 'La couleur de fin du dégradé du contenu ne doit pas dépasser 7 caractères.',
            'show_timeline.boolean' => 'Le statut de la timeline doit être vrai ou faux.',
        ]);

        $validated['show_timeline'] = $request->boolean('show_timeline');

        Histoire::create($validated);

        return redirect()->route('admin.about.histoire.index')
            ->with('success', 'Section Histoire créée avec succès.');
    }

    /**
     * Update a specific histoire section
     */
    public function updateHistoire(Request $request, Histoire $histoire)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'soustitre' => 'nullable|string|max:255',
            'content_part1' => 'required|string',
            'content_part2' => 'nullable|string',
            'gradient_from' => 'required|string|max:7',
            'gradient_to' => 'required|string|max:7',
            'content_gradient_from' => 'required|string|max:7',
            'content_gradient_to' => 'required|string|max:7',
            'show_timeline' => 'boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'soustitre.string' => 'Le sous-titre doit être une chaîne de caractères.',
            'soustitre.max' => 'Le sous-titre ne doit pas dépasser 255 caractères.',
            'content_part1.required' => 'La première partie du contenu est obligatoire.',
            'content_part1.string' => 'La première partie du contenu doit être une chaîne de caractères.',
            'content_part2.string' => 'La deuxième partie du contenu doit être une chaîne de caractères.',
            'gradient_from.required' => 'La couleur de début du dégradé est obligatoire.',
            'gradient_from.string' => 'La couleur de début du dégradé doit être une chaîne de caractères.',
            'gradient_from.max' => 'La couleur de début du dégradé ne doit pas dépasser 7 caractères.',
            'gradient_to.required' => 'La couleur de fin du dégradé est obligatoire.',
            'gradient_to.string' => 'La couleur de fin du dégradé doit être une chaîne de caractères.',
            'gradient_to.max' => 'La couleur de fin du dégradé ne doit pas dépasser 7 caractères.',
            'content_gradient_from.required' => 'La couleur de début du dégradé du contenu est obligatoire.',
            'content_gradient_from.string' => 'La couleur de début du dégradé du contenu doit être une chaîne de caractères.',
            'content_gradient_from.max' => 'La couleur de début du dégradé du contenu ne doit pas dépasser 7 caractères.',
            'content_gradient_to.required' => 'La couleur de fin du dégradé du contenu est obligatoire.',
            'content_gradient_to.string' => 'La couleur de fin du dégradé du contenu doit être une chaîne de caractères.',
            'content_gradient_to.max' => 'La couleur de fin du dégradé du contenu ne doit pas dépasser 7 caractères.',
            'show_timeline.boolean' => 'Le statut de la timeline doit être vrai ou faux.',
        ]);

        $validated['show_timeline'] = $request->boolean('show_timeline');

        $histoire->update($validated);

        return redirect()->route('admin.about.histoire.index')
            ->with('success', 'Section Histoire mise à jour avec succès.');
    }

    /**
     * Remove the specified histoire section
     */
    public function destroyHistoire(Histoire $histoire)
    {
        $histoire->delete();

        return redirect()->route('admin.about.histoire.index')
            ->with('success', 'Section Histoire supprimée avec succès.');
    }

    // ==================== MISSIONS SECTION ====================

    /**
     * Display missions
     */
    public function indexMissions(Request $request)
    {
        $perPage = $request->input('perPage', 10);
        $missions = Mission::with('about')->latest()->paginate($perPage);

        return Inertia::render('admin/about/missions', [
            'missions' => $missions,
            'filters' => $request->only(['perPage']),
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    /**
     * Store a newly created mission
     */
    public function storeMission(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'description2' => 'required|string',
            'gradient_from' => 'required|string|max:7',
            'gradient_to' => 'required|string|max:7',
            'features' => 'nullable|array',
            'features.*' => 'string|max:255',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'description2.required' => 'La deuxième description est obligatoire.',
            'description2.string' => 'La deuxième description doit être une chaîne de caractères.',
            'gradient_from.required' => 'La couleur de début du dégradé est obligatoire.',
            'gradient_from.string' => 'La couleur de début du dégradé doit être une chaîne de caractères.',
            'gradient_from.max' => 'La couleur de début du dégradé ne doit pas dépasser 7 caractères.',
            'gradient_to.required' => 'La couleur de fin du dégradé est obligatoire.',
            'gradient_to.string' => 'La couleur de fin du dégradé doit être une chaîne de caractères.',
            'gradient_to.max' => 'La couleur de fin du dégradé ne doit pas dépasser 7 caractères.',
            'features.array' => 'Les fonctionnalités doivent être un tableau.',
            'features.*.string' => 'Chaque fonctionnalité doit être une chaîne de caractères.',
            'features.*.max' => 'Chaque fonctionnalité ne doit pas dépasser 255 caractères.',
        ]);

        // Handle features array - ensure it's properly formatted
        if (isset($validated['features'])) {
            $validated['features'] = array_values(array_filter($validated['features']));
        } else {
            $validated['features'] = [];
        }

        Mission::create($validated);

        return redirect()->route('admin.about.missions.index')
            ->with('success', 'Mission créée avec succès.');
    }

    /**
     * Update the specified mission
     */
    public function updateMission(Request $request, Mission $mission)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'description2' => 'required|string',
            'gradient_from' => 'required|string|max:7',
            'gradient_to' => 'required|string|max:7',
            'features' => 'nullable|array',
            'features.*' => 'string|max:255',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'description2.required' => 'La deuxième description est obligatoire.',
            'description2.string' => 'La deuxième description doit être une chaîne de caractères.',
            'gradient_from.required' => 'La couleur de début du dégradé est obligatoire.',
            'gradient_from.string' => 'La couleur de début du dégradé doit être une chaîne de caractères.',
            'gradient_from.max' => 'La couleur de début du dégradé ne doit pas dépasser 7 caractères.',
            'gradient_to.required' => 'La couleur de fin du dégradé est obligatoire.',
            'gradient_to.string' => 'La couleur de fin du dégradé doit être une chaîne de caractères.',
            'gradient_to.max' => 'La couleur de fin du dégradé ne doit pas dépasser 7 caractères.',
            'features.array' => 'Les fonctionnalités doivent être un tableau.',
            'features.*.string' => 'Chaque fonctionnalité doit être une chaîne de caractères.',
            'features.*.max' => 'Chaque fonctionnalité ne doit pas dépasser 255 caractères.',
        ]);

        // Handle features array - ensure it's properly formatted
        if (isset($validated['features'])) {
            $validated['features'] = array_values(array_filter($validated['features']));
        } else {
            $validated['features'] = [];
        }

        $mission->update($validated);

        return redirect()->route('admin.about.missions.index')
            ->with('success', 'Mission mise à jour avec succès.');
    }

    /**
     * Remove the specified mission
     */
    public function destroyMission(Mission $mission)
    {
        $mission->delete();

        return redirect()->route('admin.about.missions.index')
            ->with('success', 'Mission supprimée avec succès.');
    }

    // ==================== GALLERIES SECTION ====================

    /**
     * Display galleries
     */
    public function indexGalleries(Request $request)
    {
         $perPage = $request->input('perPage', 10);
        $galleries = Gallery::latest()->paginate($perPage);

        return Inertia::render('admin/about/galleries', [
            'galleries' => $galleries,
            'filters' => $request->only(['perPage'])
        ]);
    }

  public function storeGallery(Request $request)
{
    $validated = $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'titre' => 'required|string|max:255',
            'soustitre' => 'required|string|max:255',
            'description' => 'required|string',
            'quote' => 'required|string',
            'gradient_from' => 'required|string|max:50',
            'gradient_to' => 'required|string|max:50',
            'visual_gradient_from' => 'required|string|max:50',
            'visual_gradient_to' => 'required|string|max:50',
            'visual_titre' => 'required|string|max:255',
            'commitments' => 'required|array|min:1',
            'commitments.*' => 'required|string|max:255'
        ], [
            'image.required' => 'L\'image est obligatoire.',
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'titre.required' => 'Le titre est obligatoire.',
            'soustitre.required' => 'Le sous-titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'quote.required' => 'La citation est obligatoire.',
            'visual_titre.required' => 'Le titre visuel est obligatoire.',
            'commitments.required' => 'Au moins un engagement est obligatoire.',
            'commitments.min' => 'Au moins un engagement est obligatoire.',
            'commitments.*.required' => 'Chaque engagement ne peut pas être vide.',
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/galleriesImages');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Generate unique filename
            $filename = 'gallery_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            $validated['image'] = 'admin/galleriesImages/' . $filename;
        }

        $gallery = Gallery::create($validated);

        return redirect()->route('admin.about.galleries.index')
            ->with('success', 'Gallery créée avec succès.');
}

/**
 * Update the specified gallery
 */
public function updateGallery(Request $request, Gallery $gallery)
{
    $validated = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'titre' => 'required|string|max:255',
            'soustitre' => 'required|string|max:255',
            'description' => 'required|string',
            'quote' => 'required|string',
            'gradient_from' => 'required|string|max:50',
            'gradient_to' => 'required|string|max:50',
            'visual_gradient_from' => 'required|string|max:50',
            'visual_gradient_to' => 'required|string|max:50',
            'visual_titre' => 'required|string|max:255',
            'commitments' => 'required|array|min:1',
            'commitments.*' => 'required|string|max:255'
        ], [
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'titre.required' => 'Le titre est obligatoire.',
            'soustitre.required' => 'Le sous-titre est obligatoire.',
            'description.required' => 'La description est obligatoire.',
            'quote.required' => 'La citation est obligatoire.',
            'visual_titre.required' => 'Le titre visuel est obligatoire.',
            'commitments.required' => 'Au moins un engagement est obligatoire.',
            'commitments.min' => 'Au moins un engagement est obligatoire.',
            'commitments.*.required' => 'Chaque engagement ne peut pas être vide.',
        ]);

        // Handle image upload if a new image is provided
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $directory = public_path('admin/galleriesImages');

            // Create directory if it doesn't exist
            if (!File::exists($directory)) {
                File::makeDirectory($directory, 0755, true);
            }

            // Delete old image if it exists
            if ($gallery->image && File::exists(public_path($gallery->image))) {
                File::delete(public_path($gallery->image));
            }

            // Generate unique filename
            $filename = 'gallery_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

            // Move image to public directory
            $image->move($directory, $filename);

            $validated['image'] = 'admin/galleriesImages/' . $filename;
        } else {
            // Keep the existing image if no new one is uploaded
            $validated['image'] = $gallery->image;
        }

        $gallery->update($validated);

        return redirect()->route('admin.about.galleries.index')
            ->with('success', 'Gallery modifiée avec succès.');

}
    /**
     * Remove the specified gallery
     */
    public function destroyGallery(Gallery $gallery)
    {
        // Delete image if exists
        if ($gallery->image && File::exists(public_path($gallery->image))) {
            File::delete(public_path($gallery->image));
        }

        $gallery->delete();

        return redirect()->route('admin.about.galleries.index')
            ->with('success', 'Gallery supprimée avec succès.');
    }
}
