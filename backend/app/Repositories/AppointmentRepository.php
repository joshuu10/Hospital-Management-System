<?php

namespace App\Repositories;

use App\Models\Appointment;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class AppointmentRepository
{
    public function __construct(
        protected Appointment $model
    ) {}

    public function paginate(int $perPage = 15, ?string $status = null, ?int $doctorId = null, ?string $date = null): LengthAwarePaginator
    {
        return $this->model
            ->with(['patient', 'doctor', 'department'])
            ->when($status, fn($q) => $q->where('status', $status))
            ->when($doctorId, fn($q) => $q->where('doctor_id', $doctorId))
            ->when($date, fn($q) => $q->whereDate('scheduled_at', $date))
            ->orderBy('scheduled_at')
            ->paginate($perPage);
    }

    public function find(int $id): ?Appointment
    {
        return $this->model->with(['patient', 'doctor', 'department'])->find($id);
    }

    public function create(array $data): Appointment
    {
        return $this->model->create($data);
    }

    public function update(Appointment $appointment, array $data): Appointment
    {
        $appointment->update($data);
        return $appointment->fresh(['patient', 'doctor', 'department']);
    }

    public function delete(Appointment $appointment): bool
    {
        return $appointment->delete();
    }
}
