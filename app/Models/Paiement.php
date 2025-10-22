<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Paiement extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'agent_contrat_id',
        'contrat_id',
        'montant_total',
        'type_paiement',
        'mode_paiement',
        'date_paiement',
        'mois', // AJOUT: pour le mois du paiement
        'annee',
        'statut'
    ];
protected $casts = [
        'date_paiement' => 'date',
        'montant_total' => 'decimal:2',
        'annee' => 'integer',
        'mois' => 'integer',
    ];

        protected static function boot()
    {
        parent::boot();

        static::creating(function ($paiement) {
            // Calculer automatiquement l'année et le mois si non fournis
            if (!empty($paiement->date_paiement)) {
                $date = \Carbon\Carbon::parse($paiement->date_paiement);
                if (empty($paiement->annee)) {
                    $paiement->annee = $date->year;
                }
                if (empty($paiement->mois)) {
                    $paiement->mois = $date->month;
                }
            }
        });

        static::updating(function ($paiement) {
            // Recalculer l'année et le mois si la date de paiement change
            if ($paiement->isDirty('date_paiement') && !empty($paiement->date_paiement)) {
                $date = \Carbon\Carbon::parse($paiement->date_paiement);
                $paiement->annee = $date->year;
                $paiement->mois = $date->month;
            }
        });
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }
 public function agent()
    {
         return $this->hasOneThrough(
            Agent::class,
            AgentContrat::class,
            'id', // Foreign key on AgentContrat table
            'id', // Foreign key on Agent table
            'agent_contrat_id', // Local key on Paiement table
            'agent_id' // Local key on AgentContrat table
        );
    }
    public function agentContrat()
    {
        return $this->belongsTo(AgentContrat::class, 'agent_contrat_id');
    }

    public function contrat()
    {
        return $this->belongsTo(Contrat::class);
    }

    // Accessor pour obtenir le nom du mois
    public function getMoisNomAttribute()
    {
        return \Carbon\Carbon::create()->month($this->mois)->locale('fr')->monthName;
    }






    // Accessor pour obtenir le nom du mois

    // Scope pour les paiements effectués
    public function scopeEffectues($query)
    {
        return $query->where('statut', 'effectue');
    }

    // Scope pour les paiements en attente
    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    // Scope pour les paiements annulés
    public function scopeAnnules($query)
    {
        return $query->where('statut', 'annule');
    }
}
