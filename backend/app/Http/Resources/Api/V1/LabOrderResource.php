<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LabOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'encounter' => new EncounterResource($this->whenLoaded('encounter')),
            'ordered_by' => $this->whenLoaded('orderedBy', fn() => [
                'id' => $this->orderedBy->id,
                'name' => $this->orderedBy->name,
            ]),
            'status' => $this->status,
            'priority' => $this->priority,
            'notes' => $this->notes,
            'items' => LabOrderItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
