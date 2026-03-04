<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'patient' => new PatientResource($this->whenLoaded('patient')),
            'encounter_id' => $this->encounter_id,
            'invoice_no' => $this->invoice_no,
            'status' => $this->status,
            'total' => (float) $this->total,
            'discount' => (float) ($this->discount ?? 0),
            'insurance_cover' => (float) ($this->insurance_cover ?? 0),
            'patient_payable' => (float) $this->patient_payable,
            'paid_amount' => (float) $this->paid_amount,
            'balance' => (float) $this->balance,
            'issued_at' => $this->issued_at?->toISOString(),
            'notes' => $this->notes,
            'items' => InvoiceItemResource::collection($this->whenLoaded('items')),
            'payments' => PaymentResource::collection($this->whenLoaded('payments')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
