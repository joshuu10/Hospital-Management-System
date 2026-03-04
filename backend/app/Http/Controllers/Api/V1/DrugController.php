<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreDrugRequest;
use App\Http\Requests\Api\V1\UpdateDrugRequest;
use App\Http\Resources\Api\V1\DrugResource;
use App\Models\Drug;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DrugController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view drugs')->only(['index', 'show', 'lowStock']);
        $this->middleware('permission:manage drugs')->only(['store', 'update', 'destroy']);
    }

    public function index(): AnonymousResourceCollection
    {
        $drugs = Drug::orderBy('name')->paginate(request('per_page', 15));

        return DrugResource::collection($drugs);
    }

    public function store(StoreDrugRequest $request): JsonResponse
    {
        $drug = Drug::create([
            'hospital_id' => auth()->user()->hospital_id,
            ...$request->validated(),
        ]);

        return response()->json(new DrugResource($drug), 201);
    }

    public function show(Drug $drug): JsonResponse
    {
        return response()->json(new DrugResource($drug));
    }

    public function update(UpdateDrugRequest $request, Drug $drug): JsonResponse
    {
        $drug->update($request->validated());

        return response()->json(new DrugResource($drug->fresh()));
    }

    public function destroy(Drug $drug): JsonResponse
    {
        $drug->delete();

        return response()->json(['message' => 'Drug deleted successfully'], 200);
    }

    public function lowStock(): JsonResponse
    {
        $drugs = Drug::get()->filter(fn ($drug) => $drug->isLowStock())->values();

        return response()->json(DrugResource::collection($drugs));
    }
}
