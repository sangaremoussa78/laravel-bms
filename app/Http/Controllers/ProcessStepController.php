<?php

namespace App\Http\Controllers;

use App\Models\ProcessStep;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProcessStepController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $processSteps = ProcessStep::latest()->get();

        return Inertia::render('admin/process-steps/process-steps', [
            'processSteps' => $processSteps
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
            'duration' => 'required|string|max:255',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'duration.required' => 'La durée est obligatoire.',
            'duration.string' => 'La durée doit être une chaîne de caractères.',
            'duration.max' => 'La durée ne doit pas dépasser 255 caractères.',
        ]);

        // Ajouter la couleur par défaut
        $validated['color_gradient'] = 'from-blue-500 to-blue-700';

        try {
            ProcessStep::create($validated);

            return redirect()->route('admin.process-steps.index')
                ->with('success', 'Étape de processus créée avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la création de l\'étape. Veuillez réessayer.')
                ->withInput();
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ProcessStep $processStep)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'duration' => 'required|string|max:255',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'titre.string' => 'Le titre doit être une chaîne de caractères.',
            'titre.max' => 'Le titre ne doit pas dépasser 255 caractères.',
            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'duration.required' => 'La durée est obligatoire.',
            'duration.string' => 'La durée doit être une chaîne de caractères.',
            'duration.max' => 'La durée ne doit pas dépasser 255 caractères.',
        ]);

        try {
            $processStep->update($validated);

            return redirect()->route('admin.process-steps.index')
                ->with('success', 'Étape de processus modifiée avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la modification de l\'étape. Veuillez réessayer.')
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProcessStep $processStep)
    {
        try {
            $processStep->delete();

            return redirect()->route('admin.process-steps.index')
                ->with('success', 'Étape de processus supprimée avec succès.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Une erreur est survenue lors de la suppression de l\'étape. Veuillez réessayer.');
        }
    }
}
