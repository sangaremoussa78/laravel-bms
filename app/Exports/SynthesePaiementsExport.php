<?php

namespace App\Exports;

use App\Models\Paiement;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithTitle;

class SynthesePaiementsExport implements FromQuery, WithHeadings, WithMapping, WithTitle
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        // Même query que PaiementsExport mais groupée par client/contrat
        return Paiement::with([
            'agentContrat.contrat.site.client',
            'agentContrat.agent',
            'client'
        ]);
    }

    public function headings(): array
    {
        return [
            'CLIENT',
            'NOMBRE DE CONTRATS',
            'NOMBRE D\'AGENTS',
            'MONTANT TOTAL CONTRATS',
            'MONTANT TOTAL PAYÉ',
            'MONTANT RESTANT',
            'TAUX DE PAIEMENT'
        ];
    }

    public function map($paiement): array
    {
        // Implémentez la logique de synthèse par client
        return [
            // Données synthétisées
        ];
    }

    public function title(): string
    {
        return 'SYNTHÈSE';
    }
}
