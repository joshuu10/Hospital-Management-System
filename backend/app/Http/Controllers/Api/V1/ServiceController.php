<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreServiceRequest;
use App\Http\Requests\Api\V1\UpdateServiceRequest;
use App\Http\Resources\Api\V1\ServiceResource;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ServiceController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $services = Service::where('hospital_id', auth()->user()->hospital_id)
            ->orderBy('name')
            ->paginate(request('per_page', 15));

        return ServiceResource::collection($services);
    }

    public function store(StoreServiceRequest $request): JsonResponse
    {
        $service = Service::create([
            'hospital_id' => auth()->user()->hospital_id,
            ...$request->validated(),
        ]);

        return response()->json(new ServiceResource($service), 201);
    }

    public function show(Service $service): JsonResponse
    {
        $this->authorizeHospital($service);
        return response()->json(new ServiceResource($service));
    }

    public function update(UpdateServiceRequest $request, Service $service): JsonResponse
    {
        $this->authorizeHospital($service);
        $service->update($request->validated());

        return response()->json(new ServiceResource($service));
    }

    public function destroy(Service $service): JsonResponse
    {
        $this->authorizeHospital($service);
        $service->delete();

        return response()->json(['message' => 'Service deleted successfully'], 200);
    }

    private function authorizeHospital(Service $service): void
    {
        if ($service->hospital_id !== auth()->user()->hospital_id) {
            abort(403, 'Unauthorized');
        }
    }
}
