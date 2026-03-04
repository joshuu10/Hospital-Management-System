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
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class PatientController extends Controller
{
    public function __construct(
        protected PatientService $patientService
    ) {
        $this->middleware('permission:view patients')->only(['index', 'show', 'search']);
        $this->middleware('permission:create patients')->only(['store']);
        $this->middleware('permission:edit patients')->only(['update']);
        $this->middleware('permission:delete patients')->only(['destroy']);
        $this->middleware('permission:create portal account')->only(['createPortalAccount']);
    }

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

    public function createPortalAccount(Patient $patient): JsonResponse
    {
        if ($patient->user_id) {
            return response()->json(['message' => 'Patient already has a portal account'], 422);
        }

        $request = request();
        $request->validate([
            'email' => 'required|email|unique:users,email',
            'name' => 'nullable|string|max:255',
        ]);
        $email = $request->input('email');
        $name = $request->input('name') ?? trim($patient->first_name . ' ' . $patient->last_name);

        $user = \App\Models\User::create([
            'hospital_id' => $patient->hospital_id,
            'name' => $name,
            'email' => $email,
            'password' => Hash::make(Str::random(32)),
            'status' => 'active',
        ]);
        $user->assignRole('patient');
        $patient->update(['user_id' => $user->id]);

        Password::broker()->sendResetLink(['email' => $email]);

        return response()->json([
            'message' => 'Portal account created. A password set link has been sent to the email.',
            'user_id' => $user->id,
        ], 201);
    }
}
