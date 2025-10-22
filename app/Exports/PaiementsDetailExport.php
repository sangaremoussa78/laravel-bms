<?php

namespace App\Exports;

use App\Models\Paiement;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class PaiementsDetailExport implements FromQuery, WithHeadings, WithMapping, WithStyles
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        $query = Paiement::with([
            'client',
            'agent',
            'agentContrat.contrat.client'
        ]);

        if (!empty($this->filters['search'])) {
            $query->where(function($q) {
                $q->whereHas('client', function($q) {
                    $q->where('nom', 'like', '%'.$this->filters['search'].'%')
                      ->orWhere('entreprise', 'like', '%'.$this->filters['search'].'%');
                })->orWhereHas('agent', function($q) {
                    $q->where('nom_complet', 'like', '%'.$this->filters['search'].'%');
                })->orWhereHas('agentContrat.contrat', function($q) {
                    $q->where('numero_contrat', 'like', '%'.$this->filters['search'].'%');
                });
            });
        }

        if (!empty($this->filters['agent_contrat_id'])) {
            $query->where('agent_contrat_id', $this->filters['agent_contrat_id']);
        }

        if (!empty($this->filters['annee'])) {
            $query->where('annee', $this->filters['annee']);
        }

        if (!empty($this->filters['statut'])) {
            $query->where('statut', $this->filters['statut']);
        }

        return $query->orderBy('date_paiement', 'desc');
    }

    public function headings(): array
    {
        return [
            'ID',
            'Client',
            'Contact Client',
            'Agent',
            'Spécialité Agent',
            'Contrat',
            'Montant Contrat',
            'Montant Paiement',
            'Type Paiement',
            'Mode Paiement',
            'Date Paiement',
            'Mois',
            'Année',
            'Statut',
            'Notes'
        ];
    }

    public function map($paiement): array
    {
        return [
            $paiement->id,
            $paiement->client->entreprise ?? 'N/A',
            $paiement->client->nom ?? 'N/A',
            $paiement->agent->nom_complet ?? 'N/A',
            $paiement->agent->specialite ?? 'N/A',
            $paiement->agentContrat->contrat->numero_contrat ?? 'N/A',
            $paiement->agentContrat->contrat->montant_total ?? 'N/A',
            $paiement->montant_total,
            $paiement->type_paiement,
            $paiement->mode_paiement,
            $paiement->date_paiement->format('d/m/Y'),
            $paiement->getMoisNomAttribute(),
            $paiement->annee,
            $paiement->statut,
            $paiement->notes ?? ''
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}
