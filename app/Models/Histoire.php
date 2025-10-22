<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Histoire extends Model
{
    protected $fillable = [
        'titre',
        'soustitre',
        'content_part1',
        'content_part2',
        'gradient_from',
        'gradient_to',
        'content_gradient_from',
        'content_gradient_to',
        'show_timeline',
    ];

    protected $casts = [
        'show_timeline' => 'boolean',
    ];

    public function about()
    {
        return $this->belongsTo(About::class);
    }
}