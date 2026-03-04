<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PrescriptionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'encounter' => new EncounterResource($this->whenLoaded('encounter')),
            'prescribed_by' => $this->whenLoaded('prescribedBy', fn() => [
                'id' => $this->prescribedBy->id,
                'name' => $this->prescribedBy->name,
            ]),
            'status' => $this->status,
            'notes' => $this->notes,
            'items' => PrescriptionItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
