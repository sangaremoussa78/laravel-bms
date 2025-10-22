<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AgentSection extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'titre_principal',
        'sous_titre'
    ];

    /**
     * Scope pour rechercher par titre
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('titre_principal', 'like', '%'.$search.'%')
                    ->orWhere('sous_titre', 'like', '%'.$search.'%');
    }

    /**
     * Accesseur pour le titre principal formaté
     */
    public function getTitrePrincipalFormateAttribute()
    {
        return ucfirst($this->titre_principal);
    }

    /**
     * Vérifie si la section a un sous-titre
     */
    public function getASousTitreAttribute()
    {
        return !empty(trim($this->sous_titre));
    }
}