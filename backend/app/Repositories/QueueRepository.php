<?php

namespace App\Repositories;

use App\Models\Queue;
use Illuminate\Database\Eloquent\Collection;

class QueueRepository
{
    public function __construct(
        protected Queue $model
    ) {}

    public function listByDepartment(?int $departmentId = null, ?string $status = null): Collection
    {
        return $this->model
            ->with(['patient', 'department', 'appointment'])
            ->when($departmentId, fn($q) => $q->where('department_id', $departmentId))
            ->when($status, fn($q) => $q->where('status', $status))
            ->orderBy('checked_in_at')
            ->get();
    }

    public function find(int $id): ?Queue
    {
        return $this->model->with(['patient', 'department'])->find($id);
    }

    public function create(array $data): Queue
    {
        return $this->model->create($data);
    }

    public function update(Queue $queue, array $data): Queue
    {
        $queue->update($data);
        return $queue->fresh();
    }
}
