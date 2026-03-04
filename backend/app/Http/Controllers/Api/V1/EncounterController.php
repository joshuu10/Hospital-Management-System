<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreEncounterRequest;
use App\Http\Resources\Api\V1\EncounterResource;
use App\Models\Encounter;
use App\Models\Queue;
use App\Models\Vital;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class EncounterController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view encounters')->only(['index', 'show']);
        $this->middleware('permission:create encounters')->only(['store']);
        $this->middleware('permission:edit encounters')->only(['update', 'destroy']);
        $this->middleware('permission:record vitals')->only(['addVitals']);
    }

    public function index(): AnonymousResourceCollection
    {
        $encounters = Encounter::with(['patient', 'doctor', 'nurse'])
            ->when(request('patient_id'), fn($q) => $q->where('patient_id', request('patient_id')))
            ->when(request('doctor_id'), fn($q) => $q->where('doctor_id', request('doctor_id')))
            ->orderBy('started_at', 'desc')
            ->paginate(request('per_page', 15));

        return EncounterResource::collection($encounters);
    }

    public function store(StoreEncounterRequest $request): JsonResponse
    {
        $queue = Queue::findOrFail($request->queue_id);
        
        $encounter = Encounter::create([
            'hospital_id' => auth()->user()->hospital_id,
            'patient_id' => $queue->patient_id,
            'appointment_id' => $queue->appointment_id,
            'doctor_id' => auth()->id(),
            'started_at' => now(),
        ]);

        $queue->update(['status' => 'in_progress']);

        return response()->json(new EncounterResource($encounter), 201);
    }

    public function show(Encounter $encounter): JsonResponse
    {
        return response()->json(new EncounterResource($encounter->load('patient', 'doctor', 'vitals', 'labOrders', 'prescriptions')));
    }

    public function addVitals(Encounter $encounter): JsonResponse
    {
        $validated = request()->validate([
            'temp' => ['nullable', 'numeric'],
            'bp_systolic' => ['nullable', 'integer'],
            'bp_diastolic' => ['nullable', 'integer'],
            'pulse' => ['nullable', 'integer'],
            'resp_rate' => ['nullable', 'integer'],
            'spo2' => ['nullable', 'integer'],
            'weight' => ['nullable', 'numeric'],
            'height' => ['nullable', 'numeric'],
        ]);

        $validated['encounter_id'] = $encounter->id;
        $validated['nurse_id'] = auth()->id();
        $validated['recorded_at'] = now();

        if (isset($validated['weight']) && isset($validated['height'])) {
            $validated['bmi'] = $validated['weight'] / (($validated['height'] / 100) ** 2);
        }

        $vital = Vital::create($validated);

        return response()->json($vital, 201);
    }

    public function update(\Illuminate\Http\Request $request, Encounter $encounter): JsonResponse
    {
        $validated = $request->validate([
            'notes' => 'nullable|string',
            'diagnosis_text' => 'nullable|string',
            'icd10_code' => 'nullable|string|max:20',
            'ended_at' => 'nullable|date',
        ]);
        if (isset($validated['ended_at'])) {
            $validated['ended_at'] = \Carbon\Carbon::parse($validated['ended_at']);
        }
        $encounter->update($validated);

        return response()->json(new EncounterResource($encounter->load('patient', 'doctor', 'vitals', 'labOrders', 'prescriptions')));
    }

    public function destroy(Encounter $encounter): JsonResponse
    {
        $encounter->delete();

        return response()->json(['message' => 'Encounter deleted successfully'], 200);
    }
}
