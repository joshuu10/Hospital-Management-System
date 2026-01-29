<?php

namespace App\Services;

use App\Models\Queue;
use App\Repositories\QueueRepository;
use Illuminate\Database\Eloquent\Collection;

class QueueService
{
    public function __construct(
        protected QueueRepository $repository
    ) {}

    public function list(?int $departmentId = null, ?string $status = null): Collection
    {
        return $this->repository->listByDepartment($departmentId, $status);
    }

    public function get(int $id): ?Queue
    {
        return $this->repository->find($id);
    }

    public function call(Queue $queue): Queue
    {
        $this->repository->update($queue, [
            'status' => 'called',
            'called_at' => now(),
        ]);
        return $queue->fresh(['patient']);
    }

    public function complete(Queue $queue): Queue
    {
        $this->repository->update($queue, [
            'status' => 'completed',
            'completed_at' => now(),
        ]);
        return $queue->fresh();
    }
}
