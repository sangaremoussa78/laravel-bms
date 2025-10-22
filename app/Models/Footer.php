<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Footer extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom_entreprise',
        'slogan',
        'description',
        'telephone',
        'email',
        'adresse',
        'horaires',
        'liens_services'
    ];

    protected $casts = [
        'liens_services' => 'array',
    ];


    public function getLiensServicesAttribute($value)
    {
        return json_decode($value, true) ?? [];
    }

    public function setLiensServicesAttribute($value)
    {
        $this->attributes['liens_services'] = json_encode($value);
    }

}
