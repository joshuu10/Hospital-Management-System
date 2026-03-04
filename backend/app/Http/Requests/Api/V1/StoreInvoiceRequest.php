<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => 'required|exists:patients,id',
            'encounter_id' => 'nullable|exists:encounters,id',
            'items' => 'required|array|min:1',
            'items.*.item_type' => 'required|in:service,lab,imaging,drug,other',
            'items.*.description' => 'required|string|max:500',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'insurance_cover' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ];
    }
}
