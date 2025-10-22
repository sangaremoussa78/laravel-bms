<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlanFeature extends Model
{
    protected $fillable = [
        'pricing_plan_id',
        'text',
        'included',
        'order'
    ];

    protected $casts = [
        'included' => 'boolean'
    ];

    public function plan()
    {
        return $this->belongsTo(PricingPlan::class);
    }
    public function pricingPlan()
    {
        return $this->belongsTo(PricingPlan::class);
    }
}
