<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateImagingOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'modality' => 'sometimes|string|max:100',
            'body_part' => 'sometimes|string|max:100',
            'status' => 'sometimes|in:ordered,completed,released',
        ];
    }
}
