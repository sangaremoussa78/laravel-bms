<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SecretariatInformation extends Model
{
    use HasFactory;

    protected $table = 'secretariat_informations';

    protected $fillable = [
        'horaires',
        'adresse',
        'localisation_bureau',
        'informations_complementaires',
        'email_contact',
        'telephone_contact'
    ];

    protected $casts = [
        'horaires' => 'array'
    ];

    /**
     * Récupère la première et unique entrée
     */
    public static function getInformations()
    {
        return static::first() ?? new static();
    }
}
