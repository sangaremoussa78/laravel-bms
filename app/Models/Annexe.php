<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Annexe extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'ville',
        'adresse',
        'telephone',
        'manager',
        'heures',
        'color',
        'urgence_24h'
    ];

    /**
     * Les casts de type pour les attributs.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'urgence_24h' => 'boolean'
    ];

    /**
     * Scope pour les annexes actives
     */
    public function scopeActive($query)
    {
        return $query;
    }

    /**
     * Scope pour rechercher par nom ou ville
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('nom', 'like', '%'.$search.'%')
                    ->orWhere('ville', 'like', '%'.$search.'%')
                    ->orWhere('manager', 'like', '%'.$search.'%');
    }

    /**
     * Accesseur pour formater le téléphone
     */
    public function getTelephoneFormateAttribute()
    {
        return preg_replace('/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/', '$1 $2 $3 $4 $5', $this->telephone);
    }

    /**
     * Accesseur pour vérifier si c'est ouvert 24h/24
     */
    public function getEstOuvert24hAttribute()
    {
        return str_contains($this->heures, '24h/24');
    }
}
