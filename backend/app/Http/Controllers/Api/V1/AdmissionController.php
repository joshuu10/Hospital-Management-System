<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreAdmissionRequest;
use App\Http\Requests\Api\V1\UpdateAdmissionRequest;
use App\Http\Resources\Api\V1\AdmissionResource;
use App\Models\Admission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdmissionController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view admissions')->only(['index', 'show', 'update', 'destroy']);
        $this->middleware('permission:admit patients')->only(['store']);
        $this->middleware('permission:discharge patients')->only(['discharge']);
    }

    public function index(): AnonymousResourceCollection
    {
        $admissions = Admission::with(['patient', 'attendingDoctor'])
            ->orderBy('admitted_at', 'desc')
            ->paginate(request('per_page', 15));

        return AdmissionResource::collection($admissions);
    }

    public function store(StoreAdmissionRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $admission = Admission::create([
            'hospital_id' => auth()->user()->hospital_id,
            'patient_id' => $validated['patient_id'],
            'attending_doctor_id' => $validated['attending_doctor_id'],
            'admitted_at' => now(),
            'ward' => $validated['ward'] ?? null,
            'bed_no' => $validated['bed_no'] ?? null,
            'admission_notes' => $validated['admission_notes'] ?? null,
        ]);

        return response()->json(new AdmissionResource($admission->load('patient', 'attendingDoctor')), 201);
    }

    public function show(Admission $admission): JsonResponse
    {
        return response()->json(new AdmissionResource($admission->load('patient', 'attendingDoctor')));
    }

    public function update(UpdateAdmissionRequest $request, Admission $admission): JsonResponse
    {
        $admission->update($request->validated());

        return response()->json(new AdmissionResource($admission->load('patient', 'attendingDoctor')));
    }

    public function destroy(Admission $admission): JsonResponse
    {
        $admission->delete();

        return response()->json(['message' => 'Admission deleted successfully'], 200);
    }

    public function discharge(Admission $admission): JsonResponse
    {
        $validated = request()->validate([
            'discharge_notes' => 'nullable|string',
        ]);

        $admission->update([
            'discharged_at' => now(),
            'status' => 'discharged',
            'discharge_notes' => $validated['discharge_notes'] ?? null,
        ]);

        return response()->json(new AdmissionResource($admission->load('patient', 'attendingDoctor')));
    }
}
