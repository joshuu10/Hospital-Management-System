<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Models\InventoryMovement;
use Illuminate\Http\JsonResponse;

class PrescriptionController extends Controller
{
    public function index()
    {
        return Prescription::with(['encounter.patient', 'prescribedBy', 'items.drug'])->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'encounter_id' => 'required|exists:encounters,id',
            'items' => 'required|array',
            'items.*.drug_id' => 'required|exists:drugs,id',
            'items.*.dose' => 'required|string',
            'items.*.frequency' => 'required|string',
            'items.*.duration_days' => 'required|integer',
            'items.*.qty' => 'required|integer',
            'notes' => 'nullable|string',
        ]);

        $prescription = Prescription::create([
            'hospital_id' => auth()->user()->hospital_id,
            'encounter_id' => $validated['encounter_id'],
            'prescribed_by' => auth()->id(),
            'notes' => $validated['notes'] ?? null,
        ]);

        foreach ($validated['items'] as $item) {
            $prescription->items()->create($item);
        }

        return response()->json($prescription->load('items.drug'), 201);
    }

    public function dispense(Prescription $prescription): JsonResponse
    {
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
        return response()->json($prescription->load('items.drug'));
    }
}
