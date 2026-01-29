<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Admission;
use Illuminate\Http\JsonResponse;

class AdmissionController extends Controller
{
    public function index()
    {
        return Admission::with(['patient', 'attendingDoctor'])->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'patient_id' => 'required|exists:patients,id',
            'attending_doctor_id' => 'required|exists:users,id',
            'ward' => 'nullable|string',
            'bed_no' => 'nullable|string',
            'admission_notes' => 'nullable|string',
        ]);

        $admission = Admission::create([
            'hospital_id' => auth()->user()->hospital_id,
            'patient_id' => $validated['patient_id'],
            'attending_doctor_id' => $validated['attending_doctor_id'],
            'admitted_at' => now(),
            'ward' => $validated['ward'] ?? null,
            'bed_no' => $validated['bed_no'] ?? null,
            'admission_notes' => $validated['admission_notes'] ?? null,
        ]);

        return response()->json($admission, 201);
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

        return response()->json($admission);
    }
}
