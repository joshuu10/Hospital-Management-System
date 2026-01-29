<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QueueResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'department' => $this->whenLoaded('department', fn() => [
                'id' => $this->department->id,
                'name' => $this->department->name,
            ]),
            'priority' => $this->priority,
            'status' => $this->status,
            'checked_in_at' => $this->checked_in_at?->toISOString(),
            'called_at' => $this->called_at?->toISOString(),
            'completed_at' => $this->completed_at?->toISOString(),
        ];
    }
}
