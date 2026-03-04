<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StorePrescriptionRequest;
use App\Http\Requests\Api\V1\UpdatePrescriptionRequest;
use App\Http\Resources\Api\V1\PrescriptionResource;
use App\Models\InventoryMovement;
use App\Models\Prescription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class PrescriptionController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view prescriptions')->only(['index', 'show']);
        $this->middleware('permission:create prescriptions')->only(['store']);
        $this->middleware('permission:view prescriptions')->only(['update', 'destroy']);
        $this->middleware('permission:dispense prescriptions')->only(['dispense']);
    }

    public function index(): AnonymousResourceCollection
    {
        $prescriptions = Prescription::with(['encounter.patient', 'prescribedBy', 'items.drug'])
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 15));

        return PrescriptionResource::collection($prescriptions);
    }

    public function store(StorePrescriptionRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $prescription = Prescription::create([
            'hospital_id' => auth()->user()->hospital_id,
            'encounter_id' => $validated['encounter_id'],
            'prescribed_by' => auth()->id(),
            'notes' => $validated['notes'] ?? null,
        ]);

        foreach ($validated['items'] as $item) {
            $prescription->items()->create($item);
        }

        return response()->json(new PrescriptionResource($prescription->load('items.drug', 'encounter', 'prescribedBy')), 201);
    }

    public function show(Prescription $prescription): JsonResponse
    {
        return response()->json(new PrescriptionResource($prescription->load('encounter.patient', 'prescribedBy', 'items.drug')));
    }

    public function update(UpdatePrescriptionRequest $request, Prescription $prescription): JsonResponse
    {
        $prescription->update($request->validated());

        return response()->json(new PrescriptionResource($prescription->load('items.drug', 'encounter', 'prescribedBy')));
    }

    public function destroy(Prescription $prescription): JsonResponse
    {
        $prescription->delete();

        return response()->json(['message' => 'Prescription deleted successfully'], 200);
    }

    public function dispense(Prescription $prescription): JsonResponse
    {
        if ($prescription->status === 'dispensed') {
            return response()->json(['message' => 'Prescription already dispensed'], 422);
        }

        $insufficient = [];
        foreach ($prescription->items as $item) {
            $drug = $item->drug;
            $available = $drug->stock;
            if ($available < $item->qty) {
                $insufficient[] = "{$drug->name}: required {$item->qty}, available {$available}";
            }
        }
        if (!empty($insufficient)) {
            return response()->json([
                'message' => 'Insufficient stock',
                'details' => $insufficient,
            ], 422);
        }

        $dispensed = DB::transaction(function () use ($prescription) {
            foreach ($prescription->items as $item) {
                InventoryMovement::create([
                    'hospital_id' => auth()->user()->hospital_id,
                    'item_type' => 'drug',
                    'item_id' => $item->drug_id,
                    'movement_type' => 'OUT',
                    'qty' => $item->qty,
                    'ref_table' => 'prescriptions',
                    'ref_id' => $prescription->id,
                    'performed_by' => auth()->id(),
                    'performed_at' => now(),
                ]);
            }
            $prescription->update(['status' => 'dispensed']);

            return $prescription->load('items.drug', 'encounter', 'prescribedBy');
        });

        return response()->json(new PrescriptionResource($dispensed));
    }
}
