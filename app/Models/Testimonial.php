<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Testimonial extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'client_id',
        'rating',
        'text',
        'resultats',
        'duree'
    ];

    /**
     * Les casts de type pour les attributs.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'resultats' => 'array'
    ];

    /**
     * Scope pour les témoignages actifs
     */
    public function scopeActive($query)
    {
        return $query;
    }

    /**
     * Scope pour rechercher par texte ou durée
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('text', 'like', '%'.$search.'%')
                    ->orWhere('duree', 'like', '%'.$search.'%')
                    ->orWhereHas('client', function ($q) use ($search) {
                        $q->where('nom', 'like', '%'.$search.'%')
                          ->orWhere('entreprise', 'like', '%'.$search.'%');
                    });
    }

    /**
     * Relation avec le client
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Accesseur pour les résultats
     */
    public function getResultatsAttribute($value)
    {
        return json_decode($value, true) ?? [];
    }

    /**
     * Mutateur pour les résultats
     */
    public function setResultatsAttribute($value)
    {
        $this->attributes['resultats'] = json_encode($value);
    }

    /**
     * Accesseur pour les étoiles de notation
     */
    public function getEtoilesAttribute()
    {
        return str_repeat('⭐', $this->rating);
    }
}
