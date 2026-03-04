<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\AppointmentResource;
use App\Http\Resources\Api\V1\InvoiceResource;
use App\Http\Resources\Api\V1\PatientResource;
use App\Http\Resources\Api\V1\PrescriptionResource;
use App\Models\ImagingOrder;
use App\Models\LabOrder;
use App\Models\Prescription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PortalController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:sanctum');
        $this->middleware(function ($request, $next) {
            if (!$request->user()->patient) {
                abort(403, 'No patient account linked.');
            }
            return $next($request);
        });
    }

    public function me(): JsonResponse
    {
        $patient = auth()->user()->patient->load('hospital');

        return response()->json(new PatientResource($patient));
    }

    public function appointments(): AnonymousResourceCollection
    {
        $patient = auth()->user()->patient;
        $appointments = $patient->appointments()
            ->with(['doctor', 'department'])
            ->orderBy('scheduled_at', 'desc')
            ->paginate(request('per_page', 15));

        return AppointmentResource::collection($appointments);
    }

    public function invoices(): AnonymousResourceCollection
    {
        $patient = auth()->user()->patient;
        $invoices = $patient->invoices()
            ->with(['items', 'payments'])
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 15));

        return InvoiceResource::collection($invoices);
    }

    public function results(): JsonResponse
    {
        $patient = auth()->user()->patient;
        $labResults = LabOrder::whereHas('encounter', fn ($q) => $q->where('patient_id', $patient->id))
            ->where('status', 'released')
            ->with(['items', 'encounter'])
            ->orderBy('created_at', 'desc')
            ->get();
        $imagingResults = ImagingOrder::whereHas('encounter', fn ($q) => $q->where('patient_id', $patient->id))
            ->where('status', 'released')
            ->with(['encounter'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'lab_orders' => $labResults,
            'imaging_orders' => $imagingResults,
        ]);
    }

    public function prescriptions(): AnonymousResourceCollection
    {
        $patient = auth()->user()->patient;
        $prescriptions = Prescription::withoutGlobalScopes()
            ->whereHas('encounter', fn ($q) => $q->where('patient_id', $patient->id))
            ->where('hospital_id', $patient->hospital_id)
            ->with(['items.drug', 'prescribedBy'])
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 15));

        return PrescriptionResource::collection($prescriptions);
    }
}
