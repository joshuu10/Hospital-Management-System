<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryMovementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_type' => $this->item_type,
            'item_id' => $this->item_id,
            'movement_type' => $this->movement_type,
            'qty' => $this->qty,
            'unit_cost' => $this->unit_cost,
            'ref_table' => $this->ref_table,
            'ref_id' => $this->ref_id,
            'performed_by' => $this->whenLoaded('performedBy', fn() => [
                'id' => $this->performedBy->id,
                'name' => $this->performedBy->name,
            ]),
            'performed_at' => $this->performed_at?->toISOString(),
            'notes' => $this->notes,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
