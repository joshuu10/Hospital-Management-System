<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreLabOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'encounter_id' => 'required|exists:encounters,id',
            'items' => 'required|array|min:1',
            'items.*.test_code' => 'required|string|max:50',
            'items.*.test_name' => 'required|string|max:255',
            'priority' => 'nullable|in:routine,urgent,stat',
            'notes' => 'nullable|string',
        ];
    }
}
