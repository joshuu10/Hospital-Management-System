<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ImagingOrderResource extends JsonResource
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
            'reported_by' => $this->whenLoaded('reportedBy', fn() => [
                'id' => $this->reportedBy->id,
                'name' => $this->reportedBy->name,
            ]),
            'modality' => $this->modality,
            'body_part' => $this->body_part,
            'status' => $this->status,
            'report_summary' => $this->report_summary,
            'reported_at' => $this->reported_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
