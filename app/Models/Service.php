<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'titre',
        'description',
        'fonctionalites'
    ];

    /**
     * Les casts de type pour les attributs.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'fonctionalites' => 'array'
    ];

    /**
     * Accesseur pour obtenir les fonctionnalités sous forme de tableau.
     */
    public function getFonctionalitesAttribute($value)
    {
        return json_decode($value, true) ?? [];
    }

    /**
     * Mutateur pour stocker les fonctionnalités sous forme de JSON.
     */
    public function setFonctionalitesAttribute($value)
    {
        $this->attributes['fonctionalites'] = json_encode($value);
    }

    /**
     * Scope pour les services actifs (si vous ajoutez un champ is_active plus tard)
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope pour rechercher par titre
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('titre', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
    }
}