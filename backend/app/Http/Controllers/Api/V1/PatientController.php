<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StorePatientRequest;
use App\Http\Requests\Api\V1\UpdatePatientRequest;
use App\Http\Resources\Api\V1\PatientResource;
use App\Models\Patient;
use App\Services\PatientService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PatientController extends Controller
{
    public function __construct(
        protected PatientService $patientService
    ) {}

    public function index(): AnonymousResourceCollection
    {
        $patients = $this->patientService->list(
            (int) request('per_page', 15),
            request('search')
        );

        return PatientResource::collection($patients);
    }

    public function store(StorePatientRequest $request): JsonResponse
    {
        $patient = $this->patientService->create($request->validated());

        return response()->json(new PatientResource($patient), 201);
    }

    public function show(Patient $patient): JsonResponse
    {
        $patient = $this->patientService->get($patient->id);

        return response()->json(new PatientResource($patient));
    }

    public function update(UpdatePatientRequest $request, Patient $patient): JsonResponse
    {
        $patient = $this->patientService->update($patient, $request->validated());

        return response()->json(new PatientResource($patient));
    }

    public function destroy(Patient $patient): JsonResponse
    {
        $this->patientService->delete($patient);

        return response()->json(['message' => 'Patient deleted successfully']);
    }

    public function search(): AnonymousResourceCollection
    {
        $patients = $this->patientService->search(request('q', ''));

        return PatientResource::collection($patients);
    }
}
