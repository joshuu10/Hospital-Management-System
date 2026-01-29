<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\LabOrder;
use Illuminate\Http\JsonResponse;

class LabOrderController extends Controller
{
    public function index()
    {
        return LabOrder::with(['encounter.patient', 'orderedBy', 'items'])->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'encounter_id' => 'required|exists:encounters,id',
            'items' => 'required|array',
            'items.*.test_code' => 'required|string',
            'items.*.test_name' => 'required|string',
            'priority' => 'nullable|in:routine,urgent,stat',
        ]);

        $order = LabOrder::create([
            'hospital_id' => auth()->user()->hospital_id,
            'encounter_id' => $validated['encounter_id'],
            'ordered_by' => auth()->id(),
            'priority' => $validated['priority'] ?? 'routine',
        ]);

        foreach ($validated['items'] as $item) {
            $order->items()->create($item);
        }

        return response()->json($order->load('items'), 201);
    }

    public function collect(LabOrder $labOrder): JsonResponse
    {
        $labOrder->update(['status' => 'collected']);
        $labOrder->items()->update(['status' => 'collected']);
        return response()->json($labOrder);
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
        return response()->json($labOrder->load('items'));
    }

    public function verify(LabOrder $labOrder): JsonResponse
    {
        $labOrder->items()->update([
            'verified_by' => auth()->id(),
            'verified_at' => now(),
        ]);
        return response()->json($labOrder->load('items'));
    }

    public function release(LabOrder $labOrder): JsonResponse
    {
        $labOrder->update(['status' => 'released']);
        return response()->json($labOrder);
    }
}
