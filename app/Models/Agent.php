<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class Agent extends Model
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
     * Relation avec le chef d'équipe (auto-référentielle)
     */

    /**
     * Relation avec les agents qui ont cet agent comme chef
     */
    public function equipe()
    {
        return $this->hasMany(Agent::class, 'chef_id');
    }

    /**
     * Relation avec le site
     */
    public function site()
    {
        return $this->belongsTo(Site::class);
    }

    /**
     * Scope pour les agents actifs (basé sur la date de fin)
     */
    public function scopeActifs($query)
    {
        return $query->whereNull('fin')->orWhere('fin', '>', now());
    }

    /**
     * Scope pour les agents sans chef (chefs d'équipe potentiels)
     */
    public function scopeSansChef($query)
    {
        return $query->whereNull('chef_id');
    }

    /**
     * Accesseur pour le statut de l'agent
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
     * Accesseur pour vérifier si l'agent est un chef d'équipe
     */
    public function getEstChefAttribute()
    {
        return $this->equipe()->exists();
    }

    /**
     * Delete the image file when the model is deleted
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($agent) {
            // Vérifier si l'agent est un chef d'équipe
            if ($agent->estChef) {
                // Réaffecter les agents de son équipe à null
                $agent->equipe()->update(['chef_id' => null]);
            }

            if ($agent->image && File::exists(public_path($agent->image))) {
                File::delete(public_path($agent->image));
            }
        });

        static::updating(function ($agent) {
            $originalImage = $agent->getOriginal('image');
            $newImage = $agent->image;

            // Delete old image if it's being replaced and exists
            if ($originalImage && $originalImage !== $newImage && File::exists(public_path($originalImage))) {
                File::delete(public_path($originalImage));
            }
        });
    }

    public function agentContrats()
    {
        return $this->hasMany(AgentContrat::class);
    }
public function chef()
{
    return $this->belongsTo(Agent::class, 'chef_id');
}

}
