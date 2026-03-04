<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreHospitalRequest;
use App\Http\Requests\Api\V1\UpdateHospitalRequest;
use App\Http\Resources\Api\V1\HospitalResource;
use App\Models\Hospital;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class HospitalController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $hospitals = Hospital::orderBy('name')->paginate(request('per_page', 15));

        return HospitalResource::collection($hospitals);
    }

    public function store(StoreHospitalRequest $request): JsonResponse
    {
        $hospital = Hospital::create($request->validated());

        return response()->json(new HospitalResource($hospital), 201);
    }

    public function show(Hospital $hospital): JsonResponse
    {
        return response()->json(new HospitalResource($hospital));
    }

    public function update(UpdateHospitalRequest $request, Hospital $hospital): JsonResponse
    {
        $hospital->update($request->validated());

        return response()->json(new HospitalResource($hospital));
    }

    public function destroy(Hospital $hospital): JsonResponse
    {
        $hospital->delete();

        return response()->json(['message' => 'Hospital deleted successfully'], 200);
    }
}
