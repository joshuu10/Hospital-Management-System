<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreImagingOrderRequest;
use App\Http\Requests\Api\V1\UpdateImagingOrderRequest;
use App\Http\Resources\Api\V1\ImagingOrderResource;
use App\Models\ImagingOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ImagingOrderController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view imaging orders')->only(['index', 'show']);
        $this->middleware('permission:create imaging orders')->only(['store']);
        $this->middleware('permission:report imaging')->only(['addReport']);
        $this->middleware('permission:view imaging orders')->only(['update', 'destroy']);
    }

    public function index(): AnonymousResourceCollection
    {
        $orders = ImagingOrder::with(['encounter.patient', 'orderedBy'])
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 15));

        return ImagingOrderResource::collection($orders);
    }

    public function store(StoreImagingOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $order = ImagingOrder::create([
            'hospital_id' => auth()->user()->hospital_id,
            'encounter_id' => $validated['encounter_id'],
            'ordered_by' => auth()->id(),
            'modality' => $validated['modality'],
            'body_part' => $validated['body_part'],
        ]);

        return response()->json(new ImagingOrderResource($order->load('encounter', 'orderedBy')), 201);
    }

    public function show(ImagingOrder $imagingOrder): JsonResponse
    {
        return response()->json(new ImagingOrderResource($imagingOrder->load('encounter.patient', 'orderedBy', 'reportedBy')));
    }

    public function update(UpdateImagingOrderRequest $request, ImagingOrder $imagingOrder): JsonResponse
    {
        $imagingOrder->update($request->validated());

        return response()->json(new ImagingOrderResource($imagingOrder->load('encounter', 'orderedBy')));
    }

    public function destroy(ImagingOrder $imagingOrder): JsonResponse
    {
        $imagingOrder->delete();

        return response()->json(['message' => 'Imaging order deleted successfully'], 200);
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

        return response()->json(new ImagingOrderResource($imagingOrder->load('encounter', 'orderedBy', 'reportedBy')));
    }
}
