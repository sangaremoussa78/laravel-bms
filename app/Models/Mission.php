<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class Mission extends Model
{
    protected $fillable = [
        'titre',
        'description',
                'description2',
        'gradient_from',
        'gradient_to',
        'features',
    ];

    protected $casts = [
        'features' => 'array',
    ];

    public function about()
    {
        return $this->belongsTo(About::class);
    }

    /**
     * Delete the image file when the model is deleted
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($mission) {
            if ($mission->image && File::exists(public_path($mission->image))) {
                File::delete(public_path($mission->image));
            }
        });

        static::updating(function ($mission) {
            $originalImage = $mission->getOriginal('image');
            $newImage = $mission->image;

            // Delete old image if it's being replaced and exists
            if ($originalImage && $originalImage !== $newImage && File::exists(public_path($originalImage))) {
                File::delete(public_path($originalImage));
            }
        });
    }
}
