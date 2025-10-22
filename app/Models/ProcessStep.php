<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProcessStep extends Model
{
    //
      protected $fillable = [
        'titre',
        'description',
        'duration',
        'color_gradient'
    ];
}
