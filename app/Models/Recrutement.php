<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Recrutement extends Model
{
    use HasFactory;

    protected $table = 'recrutements';

    protected $fillable = [
        'titre',
        'type_contrat',
        'departement',
        'localisation',
        'salaire',
        'date_limite',
        'description',
        'responsabilites',
        'qualifications',
        'avantages',
        'niveau_experience',
        'nombre_poste',
        'est_actif',
        'ordre_affichage'
    ];

    protected $casts = [
        'responsabilites' => 'array',
        'qualifications' => 'array',
        'avantages' => 'array',
        'date_limite' => 'date',
        'est_actif' => 'boolean'
    ];

    /**
     * Scope pour les postes actifs
     */
    public function scopeActif($query)
    {
        return $query->where('est_actif', true)
                    ->where('date_limite', '>=', now());
    }

    /**
     * Scope pour l'ordre d'affichage
     */
    public function scopeOrdonne($query)
    {
        return $query->orderBy('ordre_affichage')
                    ->orderBy('created_at', 'desc');
    }

    /**
     * Vérifie si le poste est encore valide
     */
    public function getEstValideAttribute()
    {
        return $this->est_actif && $this->date_limite >= now();
    }
}
