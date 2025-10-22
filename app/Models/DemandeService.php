<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DemandeService extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'site_id',
        'type',
        'description',
        'urgence',
        'statut'
    ];

    protected $casts = [
        'urgence' => 'string'
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function site()
    {
        return $this->belongsTo(Site::class);
    }
}
