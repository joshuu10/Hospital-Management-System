<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreAppointmentRequest;
use App\Http\Requests\Api\V1\UpdateAppointmentRequest;
use App\Http\Resources\Api\V1\AppointmentResource;
use App\Models\Appointment;
use App\Services\AppointmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AppointmentController extends Controller
{
    public function __construct(
        protected AppointmentService $appointmentService
    ) {
        $this->middleware('permission:view appointments')->only(['index', 'show']);
        $this->middleware('permission:create appointments')->only(['store']);
        $this->middleware('permission:edit appointments')->only(['update']);
        $this->middleware('permission:cancel appointments')->only(['destroy']);
        $this->middleware('permission:manage queue')->only(['checkIn']);
    }

    public function index(): AnonymousResourceCollection
    {
        $appointments = $this->appointmentService->list(
            (int) request('per_page', 15),
            request('status'),
            request('doctor_id') ? (int) request('doctor_id') : null,
            request('date')
        );

        return AppointmentResource::collection($appointments);
    }

    public function store(StoreAppointmentRequest $request): JsonResponse
    {
        $appointment = $this->appointmentService->create($request->validated());

        return response()->json(new AppointmentResource($appointment->load('patient', 'doctor', 'department')), 201);
    }

    public function show(Appointment $appointment): JsonResponse
    {
        $appointment = $this->appointmentService->get($appointment->id);

        return response()->json(new AppointmentResource($appointment));
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $appointment = $this->appointmentService->update($appointment, $request->validated());

        return response()->json(new AppointmentResource($appointment->load(['patient', 'doctor', 'department'])));
    }

    public function destroy(Appointment $appointment): JsonResponse
    {
        $this->appointmentService->delete($appointment);

        return response()->json(['message' => 'Appointment deleted successfully'], 200);
    }

    public function checkIn(Appointment $appointment): JsonResponse
    {
        $queue = $this->appointmentService->checkIn($appointment);

        return response()->json([
            'message' => 'Patient checked in successfully',
            'queue' => $queue,
        ]);
    }
}
