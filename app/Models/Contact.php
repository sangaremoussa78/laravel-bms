<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'titre',
        'details',
        'ville',
        'horaires',
        'description',
        'couleur',
        'ordre',
        'est_actif'
    ];

    /**
     * Les casts de type pour les attributs.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'est_actif' => 'boolean'
    ];

    /**
     * Scope pour les contacts actifs
     */
    public function scopeActif($query)
    {
        return $query->where('est_actif', true);
    }

    /**
     * Scope pour trier par ordre
     */
    public function scopeOrdonne($query)
    {
        return $query->orderBy('ordre')->orderBy('created_at', 'desc');
    }

    /**
     * Scope pour rechercher par titre ou ville
     */
    public function scopeRecherche($query, $search)
    {
        return $query->where('titre', 'like', '%'.$search.'%')
                    ->orWhere('ville', 'like', '%'.$search.'%')
                    ->orWhere('details', 'like', '%'.$search.'%');
    }
}
