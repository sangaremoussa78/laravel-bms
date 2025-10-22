<?php

namespace App\Http\Controllers;

use App\Models\PricingPlan;
use App\Models\PlanFeature;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PricingPlanController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $pricingPlans = PricingPlan::with('features')->latest()->get();

        return Inertia::render('admin/pricing-plans/pricing-plans', [
            'pricingPlans' => $pricingPlans
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'prix' => 'required|string|max:255',
            'periode' => 'required|string|max:255',
            'description' => 'required|string|min:10|max:500',
            'color_gradient' => 'required|string|max:255',
            'savings' => 'nullable|string|max:255',
            'features' => 'required|array|min:1',
            'features.*.text' => 'required|string|max:255|min:3',
            'features.*.included' => 'required|boolean',
        ], [
            'nom.required' => 'Le nom du plan est obligatoire.',
            'nom.string' => 'Le nom doit être une chaîne de caractères.',
            'nom.max' => 'Le nom ne peut pas dépasser 255 caractères.',

            'prix.required' => 'Le prix est obligatoire.',
            'prix.string' => 'Le prix doit être une chaîne de caractères.',
            'prix.max' => 'Le prix ne peut pas dépasser 255 caractères.',

            'periode.required' => 'La période est obligatoire.',
            'periode.string' => 'La période doit être une chaîne de caractères.',
            'periode.max' => 'La période ne peut pas dépasser 255 caractères.',

            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'description.min' => 'La description doit contenir au moins 10 caractères.',
            'description.max' => 'La description ne peut pas dépasser 500 caractères.',

            'color_gradient.required' => 'La couleur est obligatoire.',
            'color_gradient.string' => 'La couleur doit être une chaîne de caractères.',
            'color_gradient.max' => 'La couleur ne peut pas dépasser 255 caractères.',

            'savings.string' => 'Les économies doivent être une chaîne de caractères.',
            'savings.max' => 'Les économies ne peuvent pas dépasser 255 caractères.',

            'features.required' => 'Au moins une fonctionnalité est obligatoire.',
            'features.array' => 'Les fonctionnalités doivent être un tableau.',
            'features.min' => 'Au moins une fonctionnalité est requise.',

            'features.*.text.required' => 'Le texte de la fonctionnalité est obligatoire.',
            'features.*.text.string' => 'Le texte de la fonctionnalité doit être une chaîne de caractères.',
            'features.*.text.max' => 'Le texte de la fonctionnalité ne peut pas dépasser 255 caractères.',
            'features.*.text.min' => 'Le texte de la fonctionnalité doit contenir au moins 3 caractères.',

            'features.*.included.required' => 'Le statut de la fonctionnalité est obligatoire.',
            'features.*.included.boolean' => 'Le statut de la fonctionnalité doit être vrai ou faux.',
        ]);

        // Créer le plan
        $plan = PricingPlan::create($validated);

        // Créer les fonctionnalités
        foreach ($request->features as $index => $feature) {
            $plan->features()->create([
                'text' => $feature['text'],
                'included' => $feature['included'],
                'order' => $index
            ]);
        }

        return redirect()->route('admin.pricing-plans.index')
            ->with('success', 'Plan tarifaire créé avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, PricingPlan $pricingPlan)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:255',
            'prix' => 'required|string|max:255',
            'periode' => 'required|string|max:255',
            'description' => 'required|string|min:10|max:500',
            'color_gradient' => 'required|string|max:255',
            'savings' => 'nullable|string|max:255',
            'features' => 'required|array|min:1',
            'features.*.text' => 'required|string|max:255|min:3',
            'features.*.included' => 'required|boolean',
        ], [
            'nom.required' => 'Le nom du plan est obligatoire.',
            'nom.string' => 'Le nom doit être une chaîne de caractères.',
            'nom.max' => 'Le nom ne peut pas dépasser 255 caractères.',

            'prix.required' => 'Le prix est obligatoire.',
            'prix.string' => 'Le prix doit être une chaîne de caractères.',
            'prix.max' => 'Le prix ne peut pas dépasser 255 caractères.',

            'periode.required' => 'La période est obligatoire.',
            'periode.string' => 'La période doit être une chaîne de caractères.',
            'periode.max' => 'La période ne peut pas dépasser 255 caractères.',

            'description.required' => 'La description est obligatoire.',
            'description.string' => 'La description doit être une chaîne de caractères.',
            'description.min' => 'La description doit contenir au moins 10 caractères.',
            'description.max' => 'La description ne peut pas dépasser 500 caractères.',

            'color_gradient.required' => 'La couleur est obligatoire.',
            'color_gradient.string' => 'La couleur doit être une chaîne de caractères.',
            'color_gradient.max' => 'La couleur ne peut pas dépasser 255 caractères.',

            'savings.string' => 'Les économies doivent être une chaîne de caractères.',
            'savings.max' => 'Les économies ne peuvent pas dépasser 255 caractères.',

            'features.required' => 'Au moins une fonctionnalité est obligatoire.',
            'features.array' => 'Les fonctionnalités doivent être un tableau.',
            'features.min' => 'Au moins une fonctionnalité est requise.',

            'features.*.text.required' => 'Le texte de la fonctionnalité est obligatoire.',
            'features.*.text.string' => 'Le texte de la fonctionnalité doit être une chaîne de caractères.',
            'features.*.text.max' => 'Le texte de la fonctionnalité ne peut pas dépasser 255 caractères.',
            'features.*.text.min' => 'Le texte de la fonctionnalité doit contenir au moins 3 caractères.',

            'features.*.included.required' => 'Le statut de la fonctionnalité est obligatoire.',
            'features.*.included.boolean' => 'Le statut de la fonctionnalité doit être vrai ou faux.',
        ]);

        // Mettre à jour le plan
        $pricingPlan->update($validated);

        // Synchroniser les fonctionnalités
        $pricingPlan->features()->delete();
        foreach ($request->features as $index => $feature) {
            $pricingPlan->features()->create([
                'text' => $feature['text'],
                'included' => $feature['included'],
                'order' => $index
            ]);
        }

        return redirect()->route('admin.pricing-plans.index')
            ->with('success', 'Plan tarifaire modifié avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(PricingPlan $pricingPlan)
    {
        $pricingPlan->delete();

        return redirect()->route('admin.pricing-plans.index')
            ->with('success', 'Plan tarifaire supprimé avec succès.');
    }
}
