<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAdmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ward' => 'nullable|string|max:100',
            'bed_no' => 'nullable|string|max:50',
            'admission_notes' => 'nullable|string',
        ];
    }
}
