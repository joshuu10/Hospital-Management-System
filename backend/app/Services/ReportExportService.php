<?php

namespace App\Services;

use Barryvdh\DomPDF\Facade\Pdf;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportExportService
{
    public function export(string $title, array $columns, array $rows, string $format): StreamedResponse|\Illuminate\Http\Response
    {
        $filename = str($title)->slug()->append('-'.now()->format('Y-m-d'))->toString();

        return match ($format) {
            'csv' => $this->exportCsv($filename, $columns, $rows),
            'excel', 'xlsx' => $this->exportExcel($filename, $columns, $rows),
            'pdf' => $this->exportPdf($title, $columns, $rows, $filename),
            default => abort(422, 'Unsupported export format'),
        };
    }

    private function exportCsv(string $filename, array $columns, array $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($columns, $rows) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, array_column($columns, 'label'));
            foreach ($rows as $row) {
                $line = [];
                foreach ($columns as $col) {
                    $line[] = data_get($row, $col['key'], '');
                }
                fputcsv($handle, $line);
            }
            fclose($handle);
        }, "{$filename}.csv", [
            'Content-Type' => 'text/csv',
        ]);
    }

    private function exportExcel(string $filename, array $columns, array $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($columns, $rows) {
            $spreadsheet = new Spreadsheet;
            $sheet = $spreadsheet->getActiveSheet();
            $sheet->fromArray(array_column($columns, 'label'), null, 'A1');

            $rowIndex = 2;
            foreach ($rows as $row) {
                $line = [];
                foreach ($columns as $col) {
                    $line[] = data_get($row, $col['key'], '');
                }
                $sheet->fromArray($line, null, "A{$rowIndex}");
                $rowIndex++;
            }

            $writer = new Xlsx($spreadsheet);
            $writer->save('php://output');
        }, "{$filename}.xlsx", [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    private function exportPdf(string $title, array $columns, array $rows, string $filename): \Illuminate\Http\Response
    {
        $pdf = Pdf::loadView('reports.export', [
            'title' => $title,
            'columns' => $columns,
            'rows' => $rows,
            'generatedAt' => now()->format('Y-m-d H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->download("{$filename}.pdf");
    }
}
