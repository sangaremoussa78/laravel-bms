<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class About extends Model
{
    protected $fillable = [
        'titre',
        'description',
        'background_gradient_from',
        'background_gradient_via',
        'background_gradient_to',
    ];

    public function histoire()
    {
        return $this->hasOne(Histoire::class);
    }

    public function mission()
    {
        return $this->hasOne(Mission::class);
    }

    public function galleries()
    {
        return $this->hasMany(Gallery::class);
    }
}