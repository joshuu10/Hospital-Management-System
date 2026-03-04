<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdmissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'attending_doctor' => $this->whenLoaded('attendingDoctor', fn() => [
                'id' => $this->attendingDoctor->id,
                'name' => $this->attendingDoctor->name,
            ]),
            'admitted_at' => $this->admitted_at?->toISOString(),
            'discharged_at' => $this->discharged_at?->toISOString(),
            'ward' => $this->ward,
            'bed_no' => $this->bed_no,
            'status' => $this->status,
            'admission_notes' => $this->admission_notes,
            'discharge_notes' => $this->discharge_notes,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
