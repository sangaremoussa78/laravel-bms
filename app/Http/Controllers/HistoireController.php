<?php

namespace App\Http\Controllers;

use App\Models\Histoire;
use App\Models\About;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HistoireController extends Controller
{
    /**
     * Show the form for editing the specified resource.
     */
    public function edit(About $about)
    {
        $histoire = $about->histoire;

        return Inertia::render('admin/histoire', [
            'about' => $about,
            'histoire' => $histoire
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'soustitre' => 'required|string|max:255',
            'content_part1' => 'required|string',
            'content_part2' => 'required|string',
            'gradient_from' => 'required|string|max:50',
            'gradient_to' => 'required|string|max:50',
            'content_gradient_from' => 'required|string|max:50',
            'content_gradient_to' => 'required|string|max:50',
            'show_timeline' => 'required|boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'soustitre.required' => 'Le sous-titre est obligatoire.',
            'content_part1.required' => 'La première partie du contenu est obligatoire.',
            'content_part2.required' => 'La deuxième partie du contenu est obligatoire.',
            'gradient_from.required' => 'La couleur de départ du dégradé est obligatoire.',
            'gradient_to.required' => 'La couleur d\'arrivée du dégradé est obligatoire.',
            'content_gradient_from.required' => 'La couleur de départ du dégradé du contenu est obligatoire.',
            'content_gradient_to.required' => 'La couleur d\'arrivée du dégradé du contenu est obligatoire.',
            'show_timeline.required' => 'L\'affichage de la timeline est obligatoire.',
        ]);

        Histoire::create($validated);

        return redirect()->route('admin.about.index')
            ->with('success', 'Section Histoire créée avec succès.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Histoire $histoire)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'soustitre' => 'required|string|max:255',
            'content_part1' => 'required|string',
            'content_part2' => 'required|string',
            'gradient_from' => 'required|string|max:50',
            'gradient_to' => 'required|string|max:50',
            'content_gradient_from' => 'required|string|max:50',
            'content_gradient_to' => 'required|string|max:50',
            'show_timeline' => 'required|boolean',
        ], [
            'titre.required' => 'Le titre est obligatoire.',
            'soustitre.required' => 'Le sous-titre est obligatoire.',
            'content_part1.required' => 'La première partie du contenu est obligatoire.',
            'content_part2.required' => 'La deuxième partie du contenu est obligatoire.',
            'gradient_from.required' => 'La couleur de départ du dégradé est obligatoire.',
            'gradient_to.required' => 'La couleur d\'arrivée du dégradé est obligatoire.',
            'content_gradient_from.required' => 'La couleur de départ du dégradé du contenu est obligatoire.',
            'content_gradient_to.required' => 'La couleur d\'arrivée du dégradé du contenu est obligatoire.',
            'show_timeline.required' => 'L\'affichage de la timeline est obligatoire.',
        ]);

        $histoire->update($validated);

        return redirect()->route('admin.about.index')
            ->with('success', 'Section Histoire modifiée avec succès.');
    }
}
