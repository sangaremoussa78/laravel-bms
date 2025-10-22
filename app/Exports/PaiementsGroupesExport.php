<?php

namespace App\Exports;

use App\Models\AgentContrat;
use App\Models\Paiement;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Color;

class PaiementsGroupesExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithEvents
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function collection()
    {
        // ... (votre code collection reste identique)
        $search = $this->filters['search'] ?? '';
        $agentId = $this->filters['agent_id'] ?? '';
        $annee = $this->filters['annee'] ?? '';
        $mois = $this->filters['mois'] ?? '';
        $statut = $this->filters['statut'] ?? '';

        $query = AgentContrat::select([
                'agent_contrats.id',
                'agent_contrats.agent_id',
                'agent_contrats.contrat_id',
                'agent_contrats.montant_total',
                'paiements.mois',
                'paiements.annee'
            ])
            ->selectRaw('COALESCE(SUM(paiements.montant_total), 0) as total_paye')
            ->selectRaw('MAX(paiements.date_paiement) as derniere_date_paiement')
            ->selectRaw('GROUP_CONCAT(DISTINCT paiements.mode_paiement) as modes_paiement')
            ->selectRaw('GROUP_CONCAT(DISTINCT paiements.type_paiement) as types_paiement')
            ->selectRaw('MAX(paiements.statut) as statut')
            ->leftJoin('paiements', function($join) {
                $join->on('agent_contrats.id', '=', 'paiements.agent_contrat_id')
                     ->where('paiements.statut', 'effectue');
            })
            ->with([
                'agent:id,nom_complet,specialite',
                'contrat:id,numero_contrat,client_id',
                'contrat.client:id,entreprise,nom,titre'
            ])
            ->groupBy('agent_contrats.id', 'agent_contrats.agent_id', 'agent_contrats.contrat_id',
                     'agent_contrats.montant_total', 'paiements.mois', 'paiements.annee')
            ->havingRaw('total_paye > 0 OR ? = ""', [$search])
            ->orderBy('derniere_date_paiement', 'desc')
            ->orderBy('agent_contrats.agent_id')
            ->orderBy('paiements.annee', 'desc')
            ->orderBy('paiements.mois', 'desc');

        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                $q->whereHas('contrat.client', function($q) use ($search) {
                    $q->where('nom', 'like', '%'.$search.'%')
                      ->orWhere('entreprise', 'like', '%'.$search.'%');
                })
                ->orWhereHas('agent', function($q) use ($search) {
                    $q->where('nom_complet', 'like', '%'.$search.'%');
                })
                ->orWhereHas('contrat', function($q) use ($search) {
                    $q->where('numero_contrat', 'like', '%'.$search.'%');
                });
            });
        }

        if (!empty($agentId)) {
            $query->where('agent_contrats.agent_id', $agentId);
        }

        if (!empty($annee)) {
            $query->where('paiements.annee', $annee);
        }

        if (!empty($mois)) {
            $query->where('paiements.mois', $mois);
        }

        if (!empty($statut)) {
            if ($statut === 'complet') {
                $query->havingRaw('total_paye >= agent_contrats.montant_total');
            } elseif ($statut === 'partiel') {
                $query->havingRaw('total_paye > 0 AND total_paye < agent_contrats.montant_total');
            } elseif ($statut === 'impaye') {
                $query->havingRaw('total_paye = 0');
            }
        }

        $paiementsGroupes = $query->get();

        return $paiementsGroupes->map(function($item) {
            $moisNom = $item->mois ? \Carbon\Carbon::create()->month($item->mois)->locale('fr')->monthName : 'N/A';

            return [
                'id' => $item->id . '_' . $item->mois . '_' . $item->annee,
                'agent_contrat_id' => $item->id,
                'agent_id' => $item->agent_id,
                'contrat_id' => $item->contrat_id,
                'mois' => $item->mois,
                'mois_nom' => $moisNom,
                'annee' => $item->annee,
                'montant_total_contrat' => $item->montant_total,
                'montant_total_paye' => (float) $item->total_paye,
                'reste_a_payer' => max(0, $item->montant_total - $item->total_paye),
                'derniere_date_paiement' => $item->derniere_date_paiement,
                'modes_paiement' => $item->modes_paiement ? explode(',', $item->modes_paiement) : [],
                'types_paiement' => $item->types_paiement ? explode(',', $item->types_paiement) : [],
                'statut' => $item->total_paye >= $item->montant_total ? 'complet' :
                           ($item->total_paye > 0 ? 'partiel' : 'impaye'),
                'agent' => $item->agent,
                'contrat' => $item->contrat,
                'client' => $item->contrat->client,
                'pourcentage_paye' => $item->montant_total > 0 ? round(($item->total_paye / $item->montant_total) * 100, 2) : 0,
            ];
        });
    }

    public function headings(): array
    {
        return [
            'Client',
            'Agent',
            'Contrat',
            'Mois/Année',
            'Montant Total Contrat',
            'Montant Payé',
            'Reste à Payer',
            '% Payé',
            'Statut',
            'Dernière Date Paiement',
            'Modes Paiement'
        ];
    }

    public function map($paiement): array
    {
        return [
            $paiement['client']['entreprise'] ?? 'N/A',
            $paiement['agent']['nom_complet'] ?? 'N/A',
            $paiement['contrat']['numero_contrat'] ?? 'N/A',
            $paiement['mois_nom'] . ' ' . $paiement['annee'],
            number_format($paiement['montant_total_contrat'], 2, ',', ' ') . ' FCFA',
            number_format($paiement['montant_total_paye'], 2, ',', ' ') . ' FCFA',
            number_format($paiement['reste_a_payer'], 2, ',', ' ') . ' FCFA',
            $paiement['pourcentage_paye'] . '%',
            $this->getStatutLabel($paiement['statut']),
            $paiement['derniere_date_paiement'] ? \Carbon\Carbon::parse($paiement['derniere_date_paiement'])->format('d/m/Y') : 'N/A',
            implode(', ', $paiement['modes_paiement'])
        ];
    }

    private function getStatutLabel($statut)
    {
        $statuts = [
            'complet' => 'Complet',
            'partiel' => 'Partiel',
            'impaye' => 'Impayé'
        ];

        return $statuts[$statut] ?? $statut;
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style pour les en-têtes - SANS wrapText
            1 => [
                'font' => [
                    'color' => ['rgb' => 'blue'],
                    'size' => 12
                ],

                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                    'vertical' => Alignment::VERTICAL_CENTER,
                    'wrapText' => false // DÉSACTIVÉ pour les headings
                ],
            ],

            // Largeurs des colonnes très larges pour que tout tienne sur une ligne
            'A' => ['width' => 40], // Client
            'B' => ['width' => 35], // Agent
            'C' => ['width' => 25], // Contrat
            'D' => ['width' => 20], // Mois/Année
            'E' => ['width' => 25], // Montant Total Contrat
            'F' => ['width' => 25], // Montant Payé
            'G' => ['width' => 25], // Reste à Payer
            'H' => ['width' => 15], // % Payé
            'I' => ['width' => 15], // Statut
            'J' => ['width' => 25], // Dernière Date Paiement
            'K' => ['width' => 30], // Modes Paiement

            // Alignement des colonnes
            'D' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]],
            'H' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]],
            'I' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]],
            'J' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]],

            // Alignement à droite pour les colonnes monétaires
            'E' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_RIGHT]],
            'F' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_RIGHT]],
            'G' => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_RIGHT]],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet;
                $lastRow = $sheet->getHighestRow();

                // Style conditionnel pour la colonne Statut
                $statutColumn = 'I';
                for ($row = 2; $row <= $lastRow; $row++) {
                    $statutValue = $sheet->getCell("{$statutColumn}{$row}")->getValue();
                    $color = '000000';

                    switch ($statutValue) {
                        case 'Complet':
                            $color = '27AE60'; // Vert
                            break;
                        case 'Partiel':
                            $color = 'F39C12'; // Orange
                            break;
                        case 'Impayé':
                            $color = 'E74C3C'; // Rouge
                            break;
                    }

                    $sheet->getStyle("{$statutColumn}{$row}")
                        ->getFont()
                        ->getColor()
                        ->setRGB($color);
                }

                // Style conditionnel pour la colonne % Payé
                $pourcentageColumn = 'H';
                for ($row = 2; $row <= $lastRow; $row++) {
                    $pourcentageValue = (float) str_replace('%', '', $sheet->getCell("{$pourcentageColumn}{$row}")->getValue());
                    $color = '000000';

                    if ($pourcentageValue >= 100) {
                        $color = '27AE60'; // Vert
                    } elseif ($pourcentageValue >= 50) {
                        $color = 'F39C12'; // Orange
                    } else {
                        $color = 'E74C3C'; // Rouge
                    }

                    $sheet->getStyle("{$pourcentageColumn}{$row}")
                        ->getFont()
                        ->getColor()
                        ->setRGB($color);
                }

                // Ajuster la hauteur de la ligne d'en-tête (plus petite car une seule ligne)
                $sheet->getRowDimension(1)->setRowHeight(25);

                // Centrer verticalement tout le contenu
                $sheet->getStyle("A1:K{$lastRow}")
                    ->getAlignment()
                    ->setVertical(Alignment::VERTICAL_CENTER);

                // DÉSACTIVER le retour à la ligne automatique pour les headings
                $sheet->getStyle("A1:K1")
                    ->getAlignment()
                    ->setWrapText(false);


                // Gel des panneaux (header visible lors du défilement)
                $sheet->freezePane('A2');
            },
        ];
    }
}
