<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDrugRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $hospitalId = $this->user()->hospital_id;
        return [
            'sku' => [
                'required',
                'string',
                'max:100',
                Rule::unique('drugs')->where('hospital_id', $hospitalId),
            ],
            'name' => 'required|string|max:255',
            'form' => 'nullable|string|max:100',
            'strength' => 'nullable|string|max:100',
            'unit' => 'nullable|string|max:50',
            'reorder_level' => 'nullable|integer|min:0',
        ];
    }
}
