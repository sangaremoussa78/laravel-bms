<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class Candidature extends Model
{
    use HasFactory;

    protected $table = 'candidatures';

    protected $fillable = [
        'recrutement_id',
        'nom',
        'prenom',
        'telephone',
        'adresse',
        'niveau_etude',
        'cv_path',
        'diplome_path',
        'statut',
        'notes'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $appends = ['cv_url', 'diplome_url'];

    /**
     * Options pour le niveau d'étude
     */
    public static function getNiveauxEtude(): array
    {
        return [
            'pas_diplome' => 'Pas de diplôme',
            'def' => 'DEF',
            'bac' => 'Bac',
            'bt1' => 'BT1',
            'bt2' => 'BT2',
            'licence' => 'Licence',
            'master' => 'Master',
            'doctorat' => 'Doctorat',
            'autre' => 'Autre'
        ];
    }

    /**
     * Options pour le statut
     */
    public static function getStatuts(): array
    {
        return [
            'en_attente' => 'En attente',
            'en_cours' => 'En cours d\'examen',
            'acceptee' => 'Acceptée',
            'refusee' => 'Refusée'
        ];
    }

    /**
     * Relation avec le poste de recrutement
     */
    public function recrutement()
    {
        return $this->belongsTo(Recrutement::class);
    }

    /**
     * Accesseur pour le nom complet
     */
    public function getNomCompletAttribute(): string
    {
        return $this->prenom . ' ' . $this->nom;
    }

    /**
     * Accesseur pour le libellé du niveau d'étude
     */
    public function getNiveauEtudeLibelleAttribute(): string
    {
        return self::getNiveauxEtude()[$this->niveau_etude] ?? 'Inconnu';
    }

    /**
     * Accesseur pour le libellé du statut
     */
    public function getStatutLibelleAttribute(): string
    {
        return self::getStatuts()[$this->statut] ?? 'Inconnu';
    }

    /**
     * Accesseur pour l'URL du CV
     */
    public function getCvUrlAttribute(): ?string
    {
        return $this->cv_path ? asset($this->cv_path) : null;
    }

    /**
     * Accesseur pour l'URL du diplôme
     */
    public function getDiplomeUrlAttribute(): ?string
    {
        return $this->diplome_path ? asset($this->diplome_path) : null;
    }

    /**
     * Vérifie si la candidature a un diplôme
     */
    public function getADiplomeAttribute(): bool
    {
        return $this->niveau_etude !== 'pas_diplome' && !empty($this->diplome_path);
    }

    /**
     * Scope pour les candidatures en attente
     */
    public function scopeEnAttente($query)
    {
        return $query->where('statut', 'en_attente');
    }

    /**
     * Scope pour les candidatures en cours
     */
    public function scopeEnCours($query)
    {
        return $query->where('statut', 'en_cours');
    }

    /**
     * Scope pour les candidatures acceptées
     */
    public function scopeAcceptees($query)
    {
        return $query->where('statut', 'acceptee');
    }

    /**
     * Scope pour les candidatures refusées
     */
    public function scopeRefusees($query)
    {
        return $query->where('statut', 'refusee');
    }

    /**
     * Supprime les fichiers associés lors de la suppression de la candidature
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($candidature) {
            if ($candidature->cv_path && File::exists(public_path($candidature->cv_path))) {
                File::delete(public_path($candidature->cv_path));
            }
            if ($candidature->diplome_path && File::exists(public_path($candidature->diplome_path))) {
                File::delete(public_path($candidature->diplome_path));
            }
        });
    }
}
