<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Contrat extends Model
{
    use HasFactory;

    /**
     * Les attributs qui sont mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'client_id',
        'numero_contrat',
        'date_debut',
        'date_fin',
        'montant_total',
        'description',
        'statut'
    ];

    /**
     * Les attributs qui doivent être convertis.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
        'montant_total' => 'decimal:2',
    ];

    /**
     * Relation avec le client
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Scope pour les contrats actifs
     */
    public function scopeActifs($query)
    {
        return $query->where('statut', 'actif');
    }

    /**
     * Scope pour les contrats terminés
     */
    public function scopeTermines($query)
    {
        return $query->where('statut', 'termine');
    }

    /**
     * Scope pour les contrats suspendus
     */
    public function scopeSuspendus($query)
    {
        return $query->where('statut', 'suspendu');
    }

    /**
     * Scope pour rechercher par numéro de contrat ou description
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('numero_contrat', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%')
                    ->orWhereHas('client', function($q) use ($search) {
                        $q->where('nom', 'like', '%'.$search.'%')
                          ->orWhere('entreprise', 'like', '%'.$search.'%');
                    });
    }

    /**
     * Vérifier si le contrat est actif
     */
    public function isActif(): bool
    {
        return $this->statut === 'actif';
    }

    /**
     * Vérifier si le contrat est expiré
     */
    public function isExpired(): bool
    {
        return $this->date_fin->isPast();
    }

    /**
     * Obtenir la durée restante du contrat
     */
    public function getDureeRestante(): string
    {
        if ($this->isExpired()) {
            return 'Expiré';
        }

        return $this->date_fin->diffForHumans();
    }

    /**
     * Relation avec les paiements
     */
    public function paiements()
    {
        return $this->hasMany(Paiement::class, 'contrat_id');
    }
}
