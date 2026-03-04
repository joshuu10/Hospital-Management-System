<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Encounter;
use App\Models\Invoice;
use App\Models\Admission;
use App\Models\Drug;
use App\Models\LabOrder;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view reports');
    }

    public function dashboard()
    {
        $hospitalId = auth()->user()->hospital_id;
        $startDate = request('start_date', now()->subDays(30));
        $endDate = request('end_date', now());

        return [
            'visits_today' => Encounter::where('hospital_id', $hospitalId)
                ->whereDate('started_at', today())
                ->count(),
            'revenue_today' => Invoice::where('hospital_id', $hospitalId)
                ->whereDate('created_at', today())
                ->where('status', '!=', 'void')
                ->sum('total'),
            'admissions_today' => Admission::where('hospital_id', $hospitalId)
                ->whereDate('admitted_at', today())
                ->count(),
            'low_stock_count' => Drug::get()->filter(fn($d) => $d->isLowStock())->count(),
        ];
    }

    public function visits()
    {
        $hospitalId = auth()->user()->hospital_id;
        $startDate = request('start_date', now()->subDays(30));
        $endDate = request('end_date', now());

        return Encounter::where('hospital_id', $hospitalId)
            ->whereBetween('started_at', [$startDate, $endDate])
            ->selectRaw('DATE(started_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get();
    }

    public function revenue()
    {
        $hospitalId = auth()->user()->hospital_id;
        $startDate = request('start_date', now()->subDays(30));
        $endDate = request('end_date', now());

        return Invoice::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->where('status', '!=', 'void')
            ->selectRaw('DATE(created_at) as date, SUM(total) as revenue')
            ->groupBy('date')
            ->orderBy('date')
            ->get();
    }

    public function topServices()
    {
        $hospitalId = auth()->user()->hospital_id;
        $startDate = request('start_date', now()->subDays(30));
        $endDate = request('end_date', now());

        return DB::table('invoice_items')
            ->join('invoices', 'invoice_items.invoice_id', '=', 'invoices.id')
            ->where('invoices.hospital_id', $hospitalId)
            ->whereBetween('invoices.created_at', [$startDate, $endDate])
            ->where('invoices.status', '!=', 'void')
            ->select('invoice_items.description', DB::raw('SUM(invoice_items.qty) as total_qty, SUM(invoice_items.line_total) as total_revenue'))
            ->groupBy('invoice_items.description')
            ->orderByDesc('total_revenue')
            ->limit(10)
            ->get();
    }
}
