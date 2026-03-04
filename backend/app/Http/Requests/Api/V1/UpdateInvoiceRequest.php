<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'discount' => 'nullable|numeric|min:0',
            'insurance_cover' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ];
    }
}
