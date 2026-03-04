<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Queue;
use App\Repositories\AppointmentRepository;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;

class AppointmentService
{
    public function __construct(
        protected AppointmentRepository $repository
    ) {}

    public function list(int $perPage = 15, ?string $status = null, ?int $doctorId = null, ?string $date = null): LengthAwarePaginator
    {
        return $this->repository->paginate($perPage, $status, $doctorId, $date);
    }

    public function get(int $id): ?Appointment
    {
        return $this->repository->find($id);
    }

    public function create(array $data): Appointment
    {
        $data['hospital_id'] = Auth::user()->hospital_id;
        $data['status'] = $data['status'] ?? 'scheduled';
        return $this->repository->create($data);
    }

    public function update(Appointment $appointment, array $data): Appointment
    {
        return $this->repository->update($appointment, $data);
    }

    public function delete(Appointment $appointment): bool
    {
        return $this->repository->delete($appointment);
    }

    public function checkIn(Appointment $appointment): Queue
    {
        $appointment->update(['status' => 'checked_in']);
        return Queue::create([
            'hospital_id' => $appointment->hospital_id,
            'appointment_id' => $appointment->id,
            'patient_id' => $appointment->patient_id,
            'department_id' => $appointment->department_id,
            'checked_in_at' => now(),
            'status' => 'waiting',
        ]);
    }
}
