<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentContrat extends Model
{
    use HasFactory;

    protected $table = 'agent_contrats';

    protected $fillable = [
        'contrat_id',
        'agent_id',
        'date_debut',
        'date_fin',
        'montant_total', // CORRECTION: garder 'montant_total'
        'annee'
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
        'montant_total' => 'decimal:2', // CORRECTION: garder 'montant_total'
        'annee' => 'integer'
    ];

    /**
     * Relation avec le contrat
     */
    public function contrat(): BelongsTo
    {
        return $this->belongsTo(Contrat::class);
    }

    /**
     * Relation avec l'agent
     */
    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    /**
     * Scope pour une année spécifique
     */
    public function scopeAnnee($query, $annee)
    {
        return $query->where('annee', $annee);
    }

    /**
     * Scope pour un contrat spécifique
     */
    public function scopeContrat($query, $contratId)
    {
        return $query->where('contrat_id', $contratId);
    }

    /**
     * Vérifier si l'association est active
     */
    public function isActive(): bool
    {
        return now()->between($this->date_debut, $this->date_fin);
    }

    /**
     * Obtenir le montant total déjà attribué pour un contrat et une année
     */
    public static function getMontantTotalContrat($contratId, $annee): float
    {
        return self::where('contrat_id', $contratId)
            ->where('annee', $annee)
            ->sum('montant_total'); // CORRECTION: sum('montant_total')
    }

    /**
     * Vérifier si le montant dépasse le contrat
     */
    public static function checkMontantContrat($contratId, $annee, $montant, $excludeId = null): bool
    {
        $montantTotal = self::getMontantTotalContrat($contratId, $annee);
        $contrat = Contrat::find($contratId);

        if (!$contrat) {
            return false;
        }

        // Si on exclut un enregistrement (pour l'édition)
        if ($excludeId) {
            $ancienMontant = self::where('id', $excludeId)->value('montant_total') ?? 0; // CORRECTION: 'montant_total'
            $montantTotal -= $ancienMontant;
        }

        return ($montantTotal + $montant) <= $contrat->montant_total;
    }


public function paiements()
{
    return $this->hasMany(Paiement::class, 'agent_contrat_id');
}


}
