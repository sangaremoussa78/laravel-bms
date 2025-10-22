<?php

namespace App\Http\Controllers;
use Inertia\Inertia;
use Illuminate\Http\Request;

class Equipements extends Controller
{
    //
      public function index()
    {
        
        return Inertia::render('admin/equipes/equipes');
    }
}
