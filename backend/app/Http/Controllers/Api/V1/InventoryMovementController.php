<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\InventoryMovement;

class InventoryMovementController extends Controller
{
    public function index()
    {
        return InventoryMovement::with(['performedBy', 'item'])
            ->orderBy('performed_at', 'desc')
            ->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'item_type' => 'required|string',
            'item_id' => 'required|integer',
            'movement_type' => 'required|in:IN,OUT,ADJUST',
            'qty' => 'required|integer|min:1',
            'unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $movement = InventoryMovement::create([
            'hospital_id' => auth()->user()->hospital_id,
            'performed_by' => auth()->id(),
            'performed_at' => now(),
            ...$validated,
        ]);

        return response()->json($movement, 201);
    }
}
