<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SecretariatService extends Model
{
    use HasFactory;

    protected $table = 'secretariat_services';

    protected $fillable = [
        'titre',
        'description',
        'details',
        'ordre_affichage',
        'est_actif'
    ];

    protected $casts = [
        'details' => 'array',
        'est_actif' => 'boolean'
    ];

    /**
     * Scope pour les services actifs
     */
    public function scopeActif($query)
    {
        return $query->where('est_actif', true);
    }

    /**
     * Scope pour l'ordre d'affichage
     */
    public function scopeOrdonne($query)
    {
        return $query->orderBy('ordre_affichage');
    }
}
