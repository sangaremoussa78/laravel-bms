<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Gallery extends Model
{
    use HasFactory;

    protected $fillable = [
        'titre',
        'soustitre',
        'description',
        'quote',
        'gradient_from',
        'gradient_to',
        'visual_gradient_from',
        'visual_gradient_to',
        'visual_titre',
        'commitments',
        'image' // Ajouter ce champ
    ];

    protected $casts = [
        'commitments' => 'array'
    ];
}
