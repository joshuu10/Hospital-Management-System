<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'invoice_id' => $this->invoice_id,
            'amount' => (float) $this->amount,
            'method' => $this->method,
            'paid_at' => $this->paid_at?->toISOString(),
            'reference_no' => $this->reference_no,
            'received_by' => $this->whenLoaded('receivedBy', fn() => [
                'id' => $this->receivedBy->id,
                'name' => $this->receivedBy->name,
            ]),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
