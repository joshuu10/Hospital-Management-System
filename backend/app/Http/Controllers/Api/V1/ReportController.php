<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\ReportExportService;
use App\Services\ReportService;
use App\Support\ReportRegistry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function __construct(
        private ReportService $reportService,
        private ReportExportService $exportService
    ) {
        $this->middleware('auth:sanctum');
    }

    public function types(): JsonResponse
    {
        $reports = ReportRegistry::availableForUser(auth()->user());

        return response()->json([
            'reports' => collect($reports)->map(fn ($meta, $key) => [
                'key' => $key,
                'title' => $meta['title'],
                'description' => $meta['description'],
            ])->values(),
        ]);
    }

    public function show(string $type): JsonResponse
    {
        $user = auth()->user();
        abort_unless(ReportRegistry::userCanAccess($user, $type), 403, 'You do not have access to this report.');

        $filters = request()->only(['start_date', 'end_date', 'status', 'department_id', 'movement_type', 'method', 'gender']);
        $data = $this->reportService->get($type, $filters, $user);

        return response()->json([
            ...$data,
            'rows' => collect($data['rows'])->values(),
            'chart' => collect($data['chart'])->values(),
            'chart_secondary' => isset($data['chart_secondary']) ? collect($data['chart_secondary'])->values() : [],
        ]);
    }

    public function export(string $type, Request $request)
    {
        $user = auth()->user();
        abort_unless(ReportRegistry::userCanAccess($user, $type), 403, 'You do not have access to this report.');

        $format = $request->query('format', 'csv');
        if (! in_array($format, ['csv', 'excel', 'xlsx', 'pdf'], true)) {
            abort(422, 'Invalid export format. Use csv, excel, or pdf.');
        }

        $filters = $request->only(['start_date', 'end_date', 'status', 'department_id', 'movement_type', 'method', 'gender']);
        $data = $this->reportService->get($type, $filters, $user);
        $meta = ReportRegistry::REPORTS[$type];

        return $this->exportService->export(
            $meta['title'],
            $data['columns'],
            collect($data['rows'])->values()->all(),
            $format
        );
    }

    public function dashboard(): JsonResponse
    {
        $user = auth()->user();
        abort_unless($user->can('view reports') || $user->hasRole('super_admin'), 403);

        return response()->json($this->reportService->dashboardSummary($user));
    }

    public function visits(): JsonResponse
    {
        return response()->json(
            collect($this->reportData('visits')['chart'])->values()
        );
    }

    public function revenue(): JsonResponse
    {
        return response()->json(
            collect($this->reportData('revenue')['chart'])->values()
        );
    }

    public function topServices(): JsonResponse
    {
        return response()->json(
            collect($this->reportData('top-services')['chart'])->values()
        );
    }

    private function reportData(string $type): array
    {
        $user = auth()->user();
        abort_unless(ReportRegistry::userCanAccess($user, $type), 403);

        $filters = request()->only(['start_date', 'end_date', 'status', 'department_id', 'movement_type', 'method', 'gender']);

        return $this->reportService->get($type, $filters, $user);
    }
}
