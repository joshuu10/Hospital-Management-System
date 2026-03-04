<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreAdmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => 'required|exists:patients,id',
            'attending_doctor_id' => 'required|exists:users,id',
            'ward' => 'nullable|string|max:100',
            'bed_no' => 'nullable|string|max:50',
            'admission_notes' => 'nullable|string',
        ];
    }
}
