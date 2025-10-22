<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingPlan extends Model
{
    protected $fillable = [
        'nom',
        'prix',
        'periode',
        'description',
        'color_gradient',
        'savings'
    ];

    public function features()
    {
        return $this->hasMany(PlanFeature::class)->orderBy('order');
    }
}
