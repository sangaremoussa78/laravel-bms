<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Site extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nom',
        'client_id',
        'commentaire'
    ];

    /**
     * Relation avec le client
     */
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Relation avec les agents
     */
    public function agents()
    {
        return $this->hasMany(Agent::class);
    }

    /**
     * Relation avec les contrats
     */
    public function contrats()
    {
        return $this->hasMany(Contrat::class);
    }

    /**
     * Scope pour rechercher par nom
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('nom', 'like', '%'.$search.'%')
                    ->orWhere('commentaire', 'like', '%'.$search.'%')
                    ->orWhereHas('client', function($q) use ($search) {
                        $q->where('nom', 'like', '%'.$search.'%')
                          ->orWhere('titre', 'like', '%'.$search.'%')
                          ->orWhere('entreprise', 'like', '%'.$search.'%');
                    });
    }

    /**
     * Accesseur pour le nom complet du client
     */
    public function getNomClientAttribute()
    {
        if ($this->client) {
            if ($this->client->entreprise) {
                return $this->client->entreprise . ' (' . $this->client->titre . ' ' . $this->client->nom . ')';
            }
            return $this->client->titre . ' ' . $this->client->nom;
        }
        return 'Non assigné';
    }
    public function chefEquipes()
{
    return $this->hasMany(Chefequipe::class);
}
}
