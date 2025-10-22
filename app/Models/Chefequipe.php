<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class Chefequipe extends Model
{
    protected $fillable = [
        'image',
        'nom_complet',
        'specialite',
        'telephone',
        'nbr_annee',
        'competences',
        'salaire',
        'debut',
        'fin',
    ];

    protected $casts = [
        'competences' => 'array',
        'salaire' => 'decimal:2',
        'debut' => 'date',
        'fin' => 'date',
        'nbr_annee' => 'integer',
    ];


    /**
     * Accesseur pour le statut du chef d'équipe
     */
    public function getStatutAttribute()
    {
        if ($this->fin && $this->fin < now()) {
            return 'Inactif';
        }
        return 'Actif';
    }

    /**
     * Accesseur pour les compétences formatées
     */
    public function getCompetencesFormateesAttribute()
    {
        return $this->competences ?? [];
    }

    /**
     * Delete the image file when the model is deleted
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($chefEquipe) {
            if ($chefEquipe->image && File::exists(public_path($chefEquipe->image))) {
                File::delete(public_path($chefEquipe->image));
            }
        });

        static::updating(function ($chefEquipe) {
            $originalImage = $chefEquipe->getOriginal('image');
            $newImage = $chefEquipe->image;

            // Delete old image if it's being replaced and exists
            if ($originalImage && $originalImage !== $newImage && File::exists(public_path($originalImage))) {
                File::delete(public_path($originalImage));
            }
        });
    }

public function site()
{
    return $this->belongsTo(Site::class);
}

public function contrats()
{
    return $this->hasMany(Contrat::class);
}
}
