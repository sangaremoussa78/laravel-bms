<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;
class Client extends Authenticatable
{
    use HasFactory, Notifiable;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */

   use Notifiable;

    protected $guard = 'clients';

    protected $fillable = [
        'nom',
        'titre',
        'entreprise',
        'secteur',
        'username',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];
    /**
     * Mutateur pour hacher le mot de passe avant de le sauvegarder.
     */

    /**
     * Scope pour les clients actifs
     */
    public function scopeActive($query)
    {
        return $query;
    }

    /**
     * Scope pour rechercher par nom ou entreprise
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('nom', 'like', '%'.$search.'%')
                    ->orWhere('entreprise', 'like', '%'.$search.'%')
                    ->orWhere('secteur', 'like', '%'.$search.'%')
                    ->orWhere('username', 'like', '%'.$search.'%');
    }

    /**
     * Relation avec les témoignages
     */
    public function testimonials()
    {
        return $this->hasMany(Testimonial::class);
    }
    public function contrats()
{
    return $this->hasMany(Contrat::class, 'client_id');
}

}
