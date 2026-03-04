<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreLabOrderRequest;
use App\Http\Requests\Api\V1\UpdateLabOrderRequest;
use App\Http\Resources\Api\V1\LabOrderResource;
use App\Models\LabOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class LabOrderController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view lab orders')->only(['index', 'show']);
        $this->middleware('permission:create lab orders')->only(['store']);
        $this->middleware('permission:enter lab results')->only(['collect', 'enterResults']);
        $this->middleware('permission:verify lab results')->only(['verify']);
        $this->middleware('permission:release lab results')->only(['release']);
        $this->middleware('permission:view lab orders')->only(['update']);
        $this->middleware('permission:view lab orders')->only(['destroy']);
    }

    public function index(): AnonymousResourceCollection
    {
        $orders = LabOrder::with(['encounter.patient', 'orderedBy', 'items'])
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 15));

        return LabOrderResource::collection($orders);
    }

    public function store(StoreLabOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $order = LabOrder::create([
            'hospital_id' => auth()->user()->hospital_id,
            'encounter_id' => $validated['encounter_id'],
            'ordered_by' => auth()->id(),
            'priority' => $validated['priority'] ?? 'routine',
            'notes' => $validated['notes'] ?? null,
        ]);

        foreach ($validated['items'] as $item) {
            $order->items()->create($item);
        }

        return response()->json(new LabOrderResource($order->load('items', 'encounter', 'orderedBy')), 201);
    }

    public function show(LabOrder $labOrder): JsonResponse
    {
        return response()->json(new LabOrderResource($labOrder->load('encounter.patient', 'orderedBy', 'items')));
    }

    public function update(UpdateLabOrderRequest $request, LabOrder $labOrder): JsonResponse
    {
        $labOrder->update($request->validated());

        return response()->json(new LabOrderResource($labOrder->load('encounter', 'orderedBy', 'items')));
    }

    public function destroy(LabOrder $labOrder): JsonResponse
    {
        $labOrder->delete();

        return response()->json(['message' => 'Lab order deleted successfully'], 200);
    }

    public function collect(LabOrder $labOrder): JsonResponse
    {
        $labOrder->update(['status' => 'collected']);
        $labOrder->items()->update(['status' => 'collected']);

        return response()->json(new LabOrderResource($labOrder->load('items', 'encounter', 'orderedBy')));
    }

    public function enterResults(LabOrder $labOrder): JsonResponse
    {
        $validated = request()->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:lab_order_items,id',
            'items.*.result_value' => 'required|string',
            'items.*.result_unit' => 'nullable|string',
            'items.*.reference_range' => 'nullable|string',
            'items.*.remarks' => 'nullable|string',
        ]);

        foreach ($validated['items'] as $itemData) {
            $item = $labOrder->items()->find($itemData['id']);
            $item->update([
                'result_value' => $itemData['result_value'],
                'result_unit' => $itemData['result_unit'] ?? null,
                'reference_range' => $itemData['reference_range'] ?? null,
                'remarks' => $itemData['remarks'] ?? null,
                'status' => 'completed',
            ]);
        }

        $labOrder->update(['status' => 'ready']);

        return response()->json(new LabOrderResource($labOrder->load('items', 'encounter', 'orderedBy')));
    }

    public function verify(LabOrder $labOrder): JsonResponse
    {
        $labOrder->items()->update([
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);

        return response()->json(new LabOrderResource($labOrder->load('items', 'encounter', 'orderedBy')));
    }

    public function release(LabOrder $labOrder): JsonResponse
    {
        $labOrder->update(['status' => 'released']);

        return response()->json(new LabOrderResource($labOrder->load('items', 'encounter', 'orderedBy')));
    }
}
