<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ImagingOrder;
use Illuminate\Http\JsonResponse;

class ImagingOrderController extends Controller
{
    public function index()
    {
        return ImagingOrder::with(['encounter.patient', 'orderedBy'])->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'encounter_id' => 'required|exists:encounters,id',
            'modality' => 'required|string',
            'body_part' => 'required|string',
        ]);

        $order = ImagingOrder::create([
            'hospital_id' => auth()->user()->hospital_id,
            'encounter_id' => $validated['encounter_id'],
            'ordered_by' => auth()->id(),
            'modality' => $validated['modality'],
            'body_part' => $validated['body_part'],
        ]);

        return response()->json($order, 201);
    }

    public function addReport(ImagingOrder $imagingOrder): JsonResponse
    {
        $validated = request()->validate([
            'report_summary' => 'required|string',
        ]);

        $imagingOrder->update([
            'report_summary' => $validated['report_summary'],
            'reported_by' => auth()->id(),
            'reported_at' => now(),
            'status' => 'released',
        ]);

        return response()->json($imagingOrder);
    }
}
