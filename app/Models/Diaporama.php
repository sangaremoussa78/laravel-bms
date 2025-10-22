<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\File;

class Diaporama extends Model
{
    protected $fillable = [
        'image',
        'titre',
        'text_evidence',
        'description',
        'button1_text',
        'button2_text',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Scope pour les slides actifs
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
    
    /**
     * Delete the image file when the model is deleted
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($diaporama) {
            if ($diaporama->image && File::exists(public_path($diaporama->image))) {
                File::delete(public_path($diaporama->image));
            }
        });

        static::updating(function ($diaporama) {
            $originalImage = $diaporama->getOriginal('image');
            $newImage = $diaporama->image;

            // Delete old image if it's being replaced and exists
            if ($originalImage && $originalImage !== $newImage && File::exists(public_path($originalImage))) {
                File::delete(public_path($originalImage));
            }
        });
    }
}