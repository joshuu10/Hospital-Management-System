<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $hospitalId = $this->user()->hospital_id;
        $serviceId = $this->route('service')->id ?? null;
        return [
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('services')->where('hospital_id', $hospitalId)->ignore($serviceId),
            ],
            'name' => 'sometimes|required|string|max:255',
            'category' => 'nullable|string|max:100',
            'price' => 'sometimes|numeric|min:0',
            'description' => 'nullable|string',
        ];
    }
}
