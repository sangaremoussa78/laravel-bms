<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Equipement extends Model
{
    use HasFactory;

    protected $fillable = [
        'image',
        'nom',
        'description',
        'caracteristiques',
        'avantages'
    ];

    protected $casts = [
        'caracteristiques' => 'array',
        'avantages' => 'array'
    ];

    public function getCaracteristiquesAttribute($value)
    {
        return json_decode($value, true) ?? [];
    }

    public function setCaracteristiquesAttribute($value)
    {
        $this->attributes['caracteristiques'] = json_encode($value);
    }

    public function getAvantagesAttribute($value)
    {
        return json_decode($value, true) ?? [];
    }

    public function setAvantagesAttribute($value)
    {
        $this->attributes['avantages'] = json_encode($value);
    }

    /**
     * Obtenir l'URL complète de l'image
     */
    public function getImageUrlAttribute()
    {
        if ($this->image) {
            return asset($this->image);
        }

        return null;
    }
}
