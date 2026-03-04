<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\QueueResource;
use App\Models\Queue;
use App\Services\QueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class QueueController extends Controller
{
    public function __construct(
        protected QueueService $queueService
    ) {
        $this->middleware('permission:view queue')->only(['index']);
        $this->middleware('permission:manage queue')->only(['call', 'complete']);
    }

    public function index(): AnonymousResourceCollection
    {
        $queues = $this->queueService->list(
            request('department_id') ? (int) request('department_id') : null,
            request('status')
        );

        return QueueResource::collection($queues);
    }

    public function call(Queue $queue): JsonResponse
    {
        $queue = $this->queueService->call($queue);

        return response()->json([
            'message' => 'Patient called',
            'queue' => new QueueResource($queue),
        ]);
    }

    public function complete(Queue $queue): JsonResponse
    {
        $queue = $this->queueService->complete($queue);

        return response()->json([
            'message' => 'Queue item completed',
            'queue' => new QueueResource($queue),
        ]);
    }
}
