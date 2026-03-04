<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DrugResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'hospital_id' => $this->hospital_id,
            'sku' => $this->sku,
            'name' => $this->name,
            'form' => $this->form,
            'strength' => $this->strength,
            'unit' => $this->unit,
            'reorder_level' => $this->reorder_level,
            'stock' => $this->resource->stock ?? null,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
