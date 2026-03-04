<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreInventoryMovementRequest;
use App\Http\Resources\Api\V1\InventoryMovementResource;
use App\Models\InventoryMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class InventoryMovementController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:manage inventory')->only(['index', 'store', 'show', 'update', 'destroy']);
    }

    public function index(): AnonymousResourceCollection
    {
        $movements = InventoryMovement::with(['performedBy'])
            ->orderBy('performed_at', 'desc')
            ->paginate(request('per_page', 15));

        return InventoryMovementResource::collection($movements);
    }

    public function store(StoreInventoryMovementRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $movement = InventoryMovement::create([
            'hospital_id' => auth()->user()->hospital_id,
            'performed_by' => auth()->id(),
            'performed_at' => now(),
            'item_type' => $validated['item_type'],
            'item_id' => $validated['item_id'],
            'movement_type' => $validated['movement_type'],
            'qty' => $validated['qty'],
            'unit_cost' => $validated['unit_cost'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json(new InventoryMovementResource($movement->load('performedBy')), 201);
    }

    public function show(InventoryMovement $inventoryMovement): JsonResponse
    {
        return response()->json(new InventoryMovementResource($inventoryMovement->load('performedBy')));
    }

    public function update(\Illuminate\Http\Request $request, InventoryMovement $inventoryMovement): JsonResponse
    {
        return response()->json(['message' => 'Inventory movements are immutable'], 405);
    }

    public function destroy(InventoryMovement $inventoryMovement): JsonResponse
    {
        $inventoryMovement->delete();

        return response()->json(['message' => 'Inventory movement deleted successfully'], 200);
    }
}
