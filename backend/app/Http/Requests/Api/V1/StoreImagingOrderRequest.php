<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreImagingOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'encounter_id' => 'required|exists:encounters,id',
            'modality' => 'required|string|max:100',
            'body_part' => 'required|string|max:100',
        ];
    }
}
