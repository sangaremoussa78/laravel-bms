<?php

namespace App\Http\Controllers;

use App\Models\AgentSection;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AgentSectionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('perPage', 10);

        $agentSections = AgentSection::latest()->paginate($perPage);

        return Inertia::render('admin/agents/sections', [
            'agentSections' => $agentSections,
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
            'titre_principal' => 'required|string|max:255',
            'sous_titre' => 'required|string',
        ], [
            'titre_principal.required' => 'Le titre principal est obligatoire.',
            'titre_principal.string' => 'Le titre principal doit être du texte.',
            'titre_principal.max' => 'Le titre principal ne doit pas dépasser 255 caractères.',
            'sous_titre.required' => 'Le sous-titre est obligatoire.',
            'sous_titre.string' => 'Le sous-titre doit être du texte.',
        ]);

        AgentSection::create($validated);

        return redirect()->route('admin.agent-sections.index')
            ->with('success', 'Section agent créée avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AgentSection $agentSection)
    {
        $validated = $request->validate([
            'titre_principal' => 'required|string|max:255',
            'sous_titre' => 'required|string',
        ], [
            'titre_principal.required' => 'Le titre principal est obligatoire.',
            'titre_principal.string' => 'Le titre principal doit être du texte.',
            'titre_principal.max' => 'Le titre principal ne doit pas dépasser 255 caractères.',
            'sous_titre.required' => 'Le sous-titre est obligatoire.',
            'sous_titre.string' => 'Le sous-titre doit être du texte.',
        ]);

        $agentSection->update($validated);

        return redirect()->route('admin.agent-sections.index')
            ->with('success', 'Section agent modifiée avec succès.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AgentSection $agentSection)
    {
        $agentSection->delete();

        return redirect()->route('admin.agent-sections.index')
            ->with('success', 'Section agent supprimée avec succès.');
    }
}
