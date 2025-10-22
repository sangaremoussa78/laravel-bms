<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class SecretariatMembre extends Model
{
    use HasFactory;

    protected $table = 'secretariat_membres';

    protected $fillable = [
        'nom',
        'prenom',
        'titre',
        'image',
        'fonctions',
        'competences',
        'email',
        'telephone',
        'couleur_gradient',
        'couleur_badge',
        'horaires',
        'localisation',
        'ordre_affichage',
        'est_actif'
    ];

    protected $casts = [
        'fonctions' => 'array',
        'competences' => 'array',
        'est_actif' => 'boolean'
    ];

    /**
     * Delete the image file when the model is deleted
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($membre) {
            if ($membre->image && File::exists(public_path($membre->image))) {
                File::delete(public_path($membre->image));
            }
        });

        static::updating(function ($membre) {
            $originalImage = $membre->getOriginal('image');
            $newImage = $membre->image;

            // Delete old image if it's being replaced and exists
            if ($originalImage && $originalImage !== $newImage && File::exists(public_path($originalImage))) {
                File::delete(public_path($originalImage));
            }
        });
    }

    public function scopeActif($query)
    {
        return $query->where('est_actif', true);
    }

    public function scopeOrdonne($query)
    {
        return $query->orderBy('ordre_affichage');
    }

    public function getNomCompletAttribute()
    {
        return "{$this->prenom} {$this->nom}";
    }
}
