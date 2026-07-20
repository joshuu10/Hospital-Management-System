<?php

namespace App\Services;

use App\Models\Admission;
use App\Models\Appointment;
use App\Models\Drug;
use App\Models\Encounter;
use App\Models\ImagingOrder;
use App\Models\InventoryMovement;
use App\Models\Invoice;
use App\Models\LabOrder;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\Prescription;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public function get(string $type, array $filters, $user): array
    {
        return match ($type) {
            'visits' => $this->visits($filters, $user),
            'revenue' => $this->revenue($filters, $user),
            'top-services' => $this->topServices($filters, $user),
            'appointments' => $this->appointments($filters, $user),
            'admissions' => $this->admissions($filters, $user),
            'lab-orders' => $this->labOrders($filters, $user),
            'imaging-orders' => $this->imagingOrders($filters, $user),
            'prescriptions' => $this->prescriptions($filters, $user),
            'inventory' => $this->inventory($filters, $user),
            'invoices' => $this->invoices($filters, $user),
            'payments' => $this->payments($filters, $user),
            'patients' => $this->patients($filters, $user),
            default => abort(404, 'Report not found'),
        };
    }

    private function hospitalId($user): ?int
    {
        return $user->hospital_id;
    }

    private function dateRange(array $filters): array
    {
        return [
            $filters['start_date'] ?? now()->subDays(30)->startOfDay(),
            $filters['end_date'] ?? now()->endOfDay(),
        ];
    }

    private function isDoctor($user): bool
    {
        return $user->hasRole('doctor');
    }

    public function visits(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Encounter::where('hospital_id', $hospitalId)
            ->whereBetween('started_at', [$start, $end]);

        if ($this->isDoctor($user)) {
            $query->where('doctor_id', $user->id);
        }

        $chart = (clone $query)
            ->selectRaw('DATE(started_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->with(['patient:id,first_name,last_name,patient_no', 'doctor:id,name'])
            ->orderByDesc('started_at')
            ->limit(500)
            ->get()
            ->map(fn ($e) => [
                'date' => $e->started_at?->format('Y-m-d'),
                'patient' => trim($e->patient?->first_name.' '.$e->patient?->last_name),
                'patient_no' => $e->patient?->patient_no,
                'doctor' => $e->doctor?->name,
                'diagnosis' => $e->diagnosis_text,
            ]);

        return [
            'summary' => [
                ['label' => 'Total visits', 'value' => $chart->sum('count')],
                ['label' => 'Avg per day', 'value' => $chart->count() ? round($chart->avg('count'), 1) : 0],
            ],
            'chart' => $chart,
            'chart_type' => 'line',
            'chart_keys' => ['count'],
            'rows' => $rows,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'patient_no', 'label' => 'Patient No'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'doctor', 'label' => 'Doctor'],
                ['key' => 'diagnosis', 'label' => 'Diagnosis'],
            ],
        ];
    }

    public function revenue(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Invoice::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$start, $end])
            ->where('status', '!=', 'void');

        $chart = (clone $query)
            ->selectRaw('DATE(created_at) as date, SUM(total) as revenue')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'revenue' => (float) $r->revenue]);

        $total = (float) (clone $query)->sum('total');

        $rows = (clone $query)
            ->with('patient:id,first_name,last_name,patient_no')
            ->orderByDesc('created_at')
            ->limit(500)
            ->get()
            ->map(fn ($i) => [
                'invoice_no' => $i->invoice_no,
                'date' => $i->created_at?->format('Y-m-d'),
                'patient' => trim($i->patient?->first_name.' '.$i->patient?->last_name),
                'status' => $i->status,
                'total' => (float) $i->total,
                'patient_payable' => (float) $i->patient_payable,
            ]);

        return [
            'summary' => [
                ['label' => 'Total revenue', 'value' => number_format($total, 2)],
                ['label' => 'Invoices', 'value' => $rows->count()],
            ],
            'chart' => $chart,
            'chart_type' => 'bar',
            'chart_keys' => ['revenue'],
            'rows' => $rows,
            'columns' => [
                ['key' => 'invoice_no', 'label' => 'Invoice No'],
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'total', 'label' => 'Total'],
                ['key' => 'patient_payable', 'label' => 'Payable'],
            ],
        ];
    }

    public function topServices(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $rows = DB::table('invoice_items')
            ->join('invoices', 'invoice_items.invoice_id', '=', 'invoices.id')
            ->where('invoices.hospital_id', $hospitalId)
            ->whereBetween('invoices.created_at', [$start, $end])
            ->where('invoices.status', '!=', 'void')
            ->select(
                'invoice_items.description',
                DB::raw('SUM(invoice_items.qty) as total_qty'),
                DB::raw('SUM(invoice_items.line_total) as total_revenue')
            )
            ->groupBy('invoice_items.description')
            ->orderByDesc('total_revenue')
            ->limit(50)
            ->get()
            ->map(fn ($r) => [
                'description' => $r->description,
                'total_qty' => (int) $r->total_qty,
                'total_revenue' => (float) $r->total_revenue,
            ]);

        $chart = $rows->take(10)->values();

        return [
            'summary' => [
                ['label' => 'Services tracked', 'value' => $rows->count()],
                ['label' => 'Top revenue', 'value' => number_format($chart->first()['total_revenue'] ?? 0, 2)],
            ],
            'chart' => $chart,
            'chart_type' => 'bar',
            'chart_keys' => ['total_revenue'],
            'x_key' => 'description',
            'rows' => $rows,
            'columns' => [
                ['key' => 'description', 'label' => 'Service'],
                ['key' => 'total_qty', 'label' => 'Quantity'],
                ['key' => 'total_revenue', 'label' => 'Revenue'],
            ],
        ];
    }

    public function appointments(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Appointment::where('hospital_id', $hospitalId)
            ->whereBetween('scheduled_at', [$start, $end]);

        if ($this->isDoctor($user)) {
            $query->where('doctor_id', $user->id);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        $chart = (clone $query)
            ->selectRaw('DATE(scheduled_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'count' => (int) $r->count]);

        $statusChart = (clone $query)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => ['status' => $r->status, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->with(['patient:id,first_name,last_name', 'doctor:id,name', 'department:id,name'])
            ->orderByDesc('scheduled_at')
            ->limit(500)
            ->get()
            ->map(fn ($a) => [
                'date' => $a->scheduled_at?->format('Y-m-d H:i'),
                'patient' => trim($a->patient?->first_name.' '.$a->patient?->last_name),
                'doctor' => $a->doctor?->name,
                'department' => $a->department?->name,
                'status' => $a->status,
            ]);

        return [
            'summary' => [
                ['label' => 'Total appointments', 'value' => $chart->sum('count')],
                ['label' => 'Checked in', 'value' => $statusChart->where('status', 'checked_in')->sum('count')],
            ],
            'chart' => $chart,
            'chart_secondary' => $statusChart,
            'chart_type' => 'line',
            'chart_keys' => ['count'],
            'rows' => $rows,
            'columns' => [
                ['key' => 'date', 'label' => 'Scheduled'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'doctor', 'label' => 'Doctor'],
                ['key' => 'department', 'label' => 'Department'],
                ['key' => 'status', 'label' => 'Status'],
            ],
        ];
    }

    public function admissions(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Admission::where('hospital_id', $hospitalId)
            ->whereBetween('admitted_at', [$start, $end]);

        if ($this->isDoctor($user)) {
            $query->where('attending_doctor_id', $user->id);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $chart = (clone $query)
            ->selectRaw('DATE(admitted_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'count' => (int) $r->count]);

        $statusChart = (clone $query)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => ['status' => $r->status, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->with(['patient:id,first_name,last_name', 'attendingDoctor:id,name'])
            ->orderByDesc('admitted_at')
            ->limit(500)
            ->get()
            ->map(fn ($a) => [
                'admitted_at' => $a->admitted_at?->format('Y-m-d'),
                'patient' => trim($a->patient?->first_name.' '.$a->patient?->last_name),
                'doctor' => $a->attendingDoctor?->name,
                'ward' => $a->ward,
                'status' => $a->status,
            ]);

        return [
            'summary' => [
                ['label' => 'Admissions', 'value' => $chart->sum('count')],
                ['label' => 'Currently admitted', 'value' => $statusChart->where('status', 'admitted')->sum('count')],
            ],
            'chart' => $chart,
            'chart_secondary' => $statusChart,
            'chart_type' => 'line',
            'chart_keys' => ['count'],
            'rows' => $rows,
            'columns' => [
                ['key' => 'admitted_at', 'label' => 'Admitted'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'doctor', 'label' => 'Doctor'],
                ['key' => 'ward', 'label' => 'Ward'],
                ['key' => 'status', 'label' => 'Status'],
            ],
        ];
    }

    public function labOrders(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = LabOrder::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$start, $end]);

        if ($this->isDoctor($user)) {
            $query->where('ordered_by', $user->id);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $statusChart = (clone $query)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => ['status' => $r->status, 'count' => (int) $r->count]);

        $chart = (clone $query)
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->with(['orderedBy:id,name', 'encounter.patient:id,first_name,last_name'])
            ->orderByDesc('created_at')
            ->limit(500)
            ->get()
            ->map(fn ($o) => [
                'date' => $o->created_at?->format('Y-m-d'),
                'patient' => trim($o->encounter?->patient?->first_name.' '.$o->encounter?->patient?->last_name),
                'ordered_by' => $o->orderedBy?->name,
                'priority' => $o->priority,
                'status' => $o->status,
            ]);

        return [
            'summary' => [
                ['label' => 'Total orders', 'value' => $chart->sum('count')],
                ['label' => 'Pending', 'value' => $statusChart->whereIn('status', ['ordered', 'collected', 'in_progress'])->sum('count')],
            ],
            'chart' => $statusChart->isNotEmpty() ? $statusChart : $chart,
            'chart_type' => 'bar',
            'chart_keys' => ['count'],
            'x_key' => 'status',
            'rows' => $rows,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'ordered_by', 'label' => 'Ordered by'],
                ['key' => 'priority', 'label' => 'Priority'],
                ['key' => 'status', 'label' => 'Status'],
            ],
        ];
    }

    public function imagingOrders(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = ImagingOrder::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$start, $end]);

        if ($this->isDoctor($user)) {
            $query->where('ordered_by', $user->id);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $modalityChart = (clone $query)
            ->selectRaw('modality, COUNT(*) as count')
            ->groupBy('modality')
            ->get()
            ->map(fn ($r) => ['modality' => $r->modality, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->with(['orderedBy:id,name', 'encounter.patient:id,first_name,last_name'])
            ->orderByDesc('created_at')
            ->limit(500)
            ->get()
            ->map(fn ($o) => [
                'date' => $o->created_at?->format('Y-m-d'),
                'patient' => trim($o->encounter?->patient?->first_name.' '.$o->encounter?->patient?->last_name),
                'modality' => $o->modality,
                'body_part' => $o->body_part,
                'status' => $o->status,
            ]);

        return [
            'summary' => [
                ['label' => 'Total orders', 'value' => $rows->count()],
                ['label' => 'Modalities', 'value' => $modalityChart->count()],
            ],
            'chart' => $modalityChart,
            'chart_type' => 'bar',
            'chart_keys' => ['count'],
            'x_key' => 'modality',
            'rows' => $rows,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'modality', 'label' => 'Modality'],
                ['key' => 'body_part', 'label' => 'Body part'],
                ['key' => 'status', 'label' => 'Status'],
            ],
        ];
    }

    public function prescriptions(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Prescription::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$start, $end]);

        if ($this->isDoctor($user)) {
            $query->where('prescribed_by', $user->id);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $statusChart = (clone $query)
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => ['status' => $r->status, 'count' => (int) $r->count]);

        $chart = (clone $query)
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->with(['prescribedBy:id,name', 'encounter.patient:id,first_name,last_name'])
            ->orderByDesc('created_at')
            ->limit(500)
            ->get()
            ->map(fn ($p) => [
                'date' => $p->created_at?->format('Y-m-d'),
                'patient' => trim($p->encounter?->patient?->first_name.' '.$p->encounter?->patient?->last_name),
                'prescribed_by' => $p->prescribedBy?->name,
                'status' => $p->status,
            ]);

        return [
            'summary' => [
                ['label' => 'Prescriptions', 'value' => $chart->sum('count')],
                ['label' => 'Active', 'value' => $statusChart->where('status', 'active')->sum('count')],
            ],
            'chart' => $statusChart->isNotEmpty() ? $statusChart : $chart,
            'chart_type' => 'bar',
            'chart_keys' => ['count'],
            'x_key' => 'status',
            'rows' => $rows,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'prescribed_by', 'label' => 'Prescribed by'],
                ['key' => 'status', 'label' => 'Status'],
            ],
        ];
    }

    public function inventory(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $movementQuery = InventoryMovement::where('hospital_id', $hospitalId)
            ->whereBetween('performed_at', [$start, $end]);

        if (! empty($filters['movement_type'])) {
            $movementQuery->where('movement_type', $filters['movement_type']);
        }

        $typeChart = (clone $movementQuery)
            ->selectRaw('movement_type, SUM(qty) as total_qty')
            ->groupBy('movement_type')
            ->get()
            ->map(fn ($r) => ['movement_type' => $r->movement_type, 'total_qty' => (int) $r->total_qty]);

        $lowStock = Drug::where('hospital_id', $hospitalId)
            ->get()
            ->filter(fn ($d) => $d->isLowStock())
            ->map(fn ($d) => [
                'sku' => $d->sku,
                'name' => $d->name,
                'stock' => $d->stock,
                'reorder_level' => $d->reorder_level,
            ])
            ->values();

        $rows = (clone $movementQuery)
            ->with('performedBy:id,name')
            ->orderByDesc('performed_at')
            ->limit(500)
            ->get()
            ->map(fn ($m) => [
                'date' => $m->performed_at?->format('Y-m-d'),
                'movement_type' => $m->movement_type,
                'item_type' => $m->item_type,
                'qty' => $m->qty,
                'performed_by' => $m->performedBy?->name,
            ]);

        return [
            'summary' => [
                ['label' => 'Movements', 'value' => $rows->count()],
                ['label' => 'Low stock items', 'value' => $lowStock->count()],
            ],
            'chart' => $typeChart,
            'chart_type' => 'bar',
            'chart_keys' => ['total_qty'],
            'x_key' => 'movement_type',
            'rows' => $rows,
            'low_stock' => $lowStock,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'movement_type', 'label' => 'Type'],
                ['key' => 'item_type', 'label' => 'Item type'],
                ['key' => 'qty', 'label' => 'Qty'],
                ['key' => 'performed_by', 'label' => 'Performed by'],
            ],
        ];
    }

    public function invoices(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Invoice::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$start, $end]);

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $statusChart = (clone $query)
            ->selectRaw('status, COUNT(*) as count, SUM(patient_payable) as amount')
            ->groupBy('status')
            ->get()
            ->map(fn ($r) => [
                'status' => $r->status,
                'count' => (int) $r->count,
                'amount' => (float) $r->amount,
            ]);

        $rows = (clone $query)
            ->with('patient:id,first_name,last_name')
            ->orderByDesc('created_at')
            ->limit(500)
            ->get()
            ->map(fn ($i) => [
                'invoice_no' => $i->invoice_no,
                'date' => $i->created_at?->format('Y-m-d'),
                'patient' => trim($i->patient?->first_name.' '.$i->patient?->last_name),
                'status' => $i->status,
                'total' => (float) $i->total,
                'balance' => (float) $i->balance,
            ]);

        return [
            'summary' => [
                ['label' => 'Invoices', 'value' => $rows->count()],
                ['label' => 'Outstanding', 'value' => number_format($rows->sum('balance'), 2)],
            ],
            'chart' => $statusChart,
            'chart_type' => 'bar',
            'chart_keys' => ['count'],
            'x_key' => 'status',
            'rows' => $rows,
            'columns' => [
                ['key' => 'invoice_no', 'label' => 'Invoice No'],
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'patient', 'label' => 'Patient'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'total', 'label' => 'Total'],
                ['key' => 'balance', 'label' => 'Balance'],
            ],
        ];
    }

    public function payments(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Payment::whereHas('invoice', fn ($q) => $q->where('hospital_id', $hospitalId))
            ->whereBetween('paid_at', [$start, $end]);

        if (! empty($filters['method'])) {
            $query->where('method', $filters['method']);
        }

        $methodChart = (clone $query)
            ->selectRaw('method, SUM(amount) as total')
            ->groupBy('method')
            ->get()
            ->map(fn ($r) => ['method' => $r->method, 'total' => (float) $r->total]);

        $chart = (clone $query)
            ->selectRaw('DATE(paid_at) as date, SUM(amount) as total')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'total' => (float) $r->total]);

        $rows = (clone $query)
            ->with(['invoice:id,invoice_no', 'receivedBy:id,name'])
            ->orderByDesc('paid_at')
            ->limit(500)
            ->get()
            ->map(fn ($p) => [
                'date' => $p->paid_at?->format('Y-m-d'),
                'invoice_no' => $p->invoice?->invoice_no,
                'method' => $p->method,
                'amount' => (float) $p->amount,
                'received_by' => $p->receivedBy?->name,
            ]);

        return [
            'summary' => [
                ['label' => 'Total collected', 'value' => number_format($rows->sum('amount'), 2)],
                ['label' => 'Transactions', 'value' => $rows->count()],
            ],
            'chart' => $methodChart->isNotEmpty() ? $methodChart : $chart,
            'chart_type' => 'bar',
            'chart_keys' => ['total'],
            'x_key' => $methodChart->isNotEmpty() ? 'method' : 'date',
            'rows' => $rows,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'invoice_no', 'label' => 'Invoice'],
                ['key' => 'method', 'label' => 'Method'],
                ['key' => 'amount', 'label' => 'Amount'],
                ['key' => 'received_by', 'label' => 'Received by'],
            ],
        ];
    }

    public function patients(array $filters, $user): array
    {
        [$start, $end] = $this->dateRange($filters);
        $hospitalId = $this->hospitalId($user);

        $query = Patient::where('hospital_id', $hospitalId)
            ->whereBetween('created_at', [$start, $end]);

        if (! empty($filters['gender'])) {
            $query->where('gender', $filters['gender']);
        }

        $chart = (clone $query)
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($r) => ['date' => $r->date, 'count' => (int) $r->count]);

        $genderChart = (clone $query)
            ->selectRaw('gender, COUNT(*) as count')
            ->groupBy('gender')
            ->get()
            ->map(fn ($r) => ['gender' => $r->gender, 'count' => (int) $r->count]);

        $rows = (clone $query)
            ->orderByDesc('created_at')
            ->limit(500)
            ->get()
            ->map(fn ($p) => [
                'patient_no' => $p->patient_no,
                'name' => trim($p->first_name.' '.$p->last_name),
                'gender' => $p->gender,
                'phone' => $p->phone,
                'registered' => $p->created_at?->format('Y-m-d'),
            ]);

        return [
            'summary' => [
                ['label' => 'New patients', 'value' => $chart->sum('count')],
                ['label' => 'Male / Female', 'value' => $genderChart->where('gender', 'male')->sum('count').' / '.$genderChart->where('gender', 'female')->sum('count')],
            ],
            'chart' => $chart,
            'chart_secondary' => $genderChart,
            'chart_type' => 'line',
            'chart_keys' => ['count'],
            'rows' => $rows,
            'columns' => [
                ['key' => 'patient_no', 'label' => 'Patient No'],
                ['key' => 'name', 'label' => 'Name'],
                ['key' => 'gender', 'label' => 'Gender'],
                ['key' => 'phone', 'label' => 'Phone'],
                ['key' => 'registered', 'label' => 'Registered'],
            ],
        ];
    }

    public function dashboardSummary($user): array
    {
        $hospitalId = $this->hospitalId($user);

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
            'low_stock_count' => Drug::where('hospital_id', $hospitalId)
                ->get()
                ->filter(fn ($d) => $d->isLowStock())
                ->count(),
        ];
    }
}
