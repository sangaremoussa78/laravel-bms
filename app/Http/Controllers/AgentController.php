<?php

namespace App\Http\Controllers;

use App\Models\Agent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\File;

class AgentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Pagination avec 10 éléments par page
        $agents =Agent::latest()->paginate(10);

        return Inertia::render('admin/agents/agents', [
            'agents' => $agents
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'nom_complet' => 'required|string|max:255',
            'specialite' => 'required|string|max:255',
            'telephone' => 'required|string|max:20',
            'nbr_annee' => 'required|integer|min:0',
            'competences' => 'required|array|min:1',
            'competences.*' => 'required|string|max:255',
            'salaire' => 'required|numeric|min:0',
            'debut' => 'required|date',
            'fin' => 'nullable|date|after:debut',
        ], [
            'image.required' => 'La photo de l\'agent est obligatoire.',
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'nom_complet.required' => 'Le nom complet est obligatoire.',
            'nom_complet.string' => 'Le nom complet doit être du texte.',
            'nom_complet.max' => 'Le nom complet ne doit pas dépasser 255 caractères.',
            'specialite.required' => 'La spécialité est obligatoire.',
            'specialite.string' => 'La spécialité doit être du texte.',
            'specialite.max' => 'La spécialité ne doit pas dépasser 255 caractères.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'telephone.string' => 'Le téléphone doit être du texte.',
            'telephone.max' => 'Le téléphone ne doit pas dépasser 20 caractères.',
            'nbr_annee.required' => 'Le nombre d\'années d\'expérience est obligatoire.',
            'nbr_annee.integer' => 'Le nombre d\'années doit être un nombre entier.',
            'nbr_annee.min' => 'Le nombre d\'années ne peut pas être négatif.',
            'competences.required' => 'Au moins une compétence est obligatoire.',
            'competences.array' => 'Les compétences doivent être un tableau.',
            'competences.min' => 'Au moins une compétence est requise.',
            'competences.*.required' => 'Chaque compétence doit avoir un contenu.',
            'competences.*.string' => 'Chaque compétence doit être du texte.',
            'competences.*.max' => 'Chaque compétence ne doit pas dépasser 255 caractères.',
            'salaire.required' => 'Le salaire est obligatoire.',
            'salaire.numeric' => 'Le salaire doit être un nombre.',
            'salaire.min' => 'Le salaire ne peut pas être négatif.',
            'debut.required' => 'La date de début est obligatoire.',
            'debut.date' => 'La date de début doit être une date valide.',
            'fin.date' => 'La date de fin doit être une date valide.',
            'fin.after' => 'La date de fin doit être après la date de début.',
        ]);

        try {
            // Handle image upload to public directory
            if ($request->hasFile('image')) {
                $image = $request->file('image');
                $directory = public_path('admin/agentsImages');

                // Create directory if it doesn't exist
                if (!File::exists($directory)) {
                    File::makeDirectory($directory, 0755, true);
                }

                // Generate unique filename
                $filename = 'agent_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

                // Move image to public directory
                $image->move($directory, $filename);

                // Stocker le chemin relatif
                $validated['image'] = 'admin/agentsImages/' . $filename;
            }

            // Convertir les compétences en JSON
            $validated['competences'] = json_encode($validated['competences']);


            $agent = Agent::create($validated);

            return redirect()->route('admin.agents.index')
                ->with('success', 'Agent créé avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la création de l\'agent. Veuillez réessayer.')
                ->withInput();
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Agent $agent)
    {
        $validated = $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'nom_complet' => 'required|string|max:255',
            'specialite' => 'required|string|max:255',
            'telephone' => 'required|string|max:20',
            'nbr_annee' => 'required|integer|min:0',
            'competences' => 'required|array|min:1',
            'competences.*' => 'required|string|max:255',
            'salaire' => 'required|numeric|min:0',
            'debut' => 'required|date',
            'fin' => 'nullable|date|after:debut',
        ], [
            'image.image' => 'Le fichier doit être une image.',
            'image.mimes' => 'L\'image doit être au format jpeg, png, jpg, gif ou webp.',
            'image.max' => 'L\'image ne doit pas dépasser 2MB.',
            'nom_complet.required' => 'Le nom complet est obligatoire.',
            'nom_complet.string' => 'Le nom complet doit être du texte.',
            'nom_complet.max' => 'Le nom complet ne doit pas dépasser 255 caractères.',
            'specialite.required' => 'La spécialité est obligatoire.',
            'specialite.string' => 'La spécialité doit être du texte.',
            'specialite.max' => 'La spécialité ne doit pas dépasser 255 caractères.',
            'telephone.required' => 'Le téléphone est obligatoire.',
            'telephone.string' => 'Le téléphone doit être du texte.',
            'telephone.max' => 'Le téléphone ne doit pas dépasser 20 caractères.',
            'nbr_annee.required' => 'Le nombre d\'années d\'expérience est obligatoire.',
            'nbr_annee.integer' => 'Le nombre d\'années doit être un nombre entier.',
            'nbr_annee.min' => 'Le nombre d\'années ne peut pas être négatif.',
            'competences.required' => 'Au moins une compétence est obligatoire.',
            'competences.array' => 'Les compétences doivent être un tableau.',
            'competences.min' => 'Au moins une compétence est requise.',
            'competences.*.required' => 'Chaque compétence doit avoir un contenu.',
            'competences.*.string' => 'Chaque compétence doit être du texte.',
            'competences.*.max' => 'Chaque compétence ne doit pas dépasser 255 caractères.',
            'salaire.required' => 'Le salaire est obligatoire.',
            'salaire.numeric' => 'Le salaire doit être un nombre.',
            'salaire.min' => 'Le salaire ne peut pas être négatif.',
            'debut.required' => 'La date de début est obligatoire.',
            'debut.date' => 'La date de début doit être une date valide.',
            'fin.date' => 'La date de fin doit être une date valide.',
            'fin.after' => 'La date de fin doit être après la date de début.',
        ]);

        try {
            // Handle image upload if a new image is provided
            if ($request->hasFile('image')) {
                $image = $request->file('image');
                $directory = public_path('admin/agentsImages');

                // Create directory if it doesn't exist
                if (!File::exists($directory)) {
                    File::makeDirectory($directory, 0755, true);
                }

                // Delete old image if it exists
                if ($agent->image && File::exists(public_path($agent->image))) {
                    File::delete(public_path($agent->image));
                }

                // Generate unique filename
                $filename = 'agent_' . time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();

                // Move image to public directory
                $image->move($directory, $filename);

                $validated['image'] = 'admin/agentsImages/' . $filename;
            } else {
                // Keep the existing image if no new one is uploaded
                $validated['image'] = $agent->image;
            }

            // Convertir les compétences en JSON
            $validated['competences'] = json_encode($validated['competences']);


            $agent->update($validated);

            return redirect()->route('admin.agents.index')
                ->with('success', 'Agent modifié avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la modification de l\'agent. Veuillez réessayer.')
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Agent $agent)
    {
        try {
            // Delete image file
            if ($agent->image && File::exists(public_path($agent->image))) {
                File::delete(public_path($agent->image));
            }

            $agent->delete();

            return redirect()->route('admin.agents.index')
                ->with('success', 'Agent supprimé avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la suppression de l\'agent. Veuillez réessayer.');
        }
    }
}
