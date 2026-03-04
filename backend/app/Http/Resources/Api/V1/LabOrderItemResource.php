<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LabOrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'test_code' => $this->test_code,
            'test_name' => $this->test_name,
            'status' => $this->status,
            'result_value' => $this->result_value,
            'result_unit' => $this->result_unit,
            'reference_range' => $this->reference_range,
            'remarks' => $this->remarks,
            'verified_at' => $this->verified_at?->toISOString(),
        ];
    }
}
