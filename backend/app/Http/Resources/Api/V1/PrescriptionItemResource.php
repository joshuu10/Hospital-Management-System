<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PrescriptionItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'drug' => new DrugResource($this->whenLoaded('drug')),
            'dose' => $this->dose,
            'frequency' => $this->frequency,
            'duration_days' => $this->duration_days,
            'instructions' => $this->instructions,
            'qty' => $this->qty,
        ];
    }
}
