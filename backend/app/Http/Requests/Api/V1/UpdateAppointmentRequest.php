<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => ['sometimes', 'exists:patients,id'],
            'doctor_id' => ['sometimes', 'exists:users,id'],
            'department_id' => ['sometimes', 'exists:departments,id'],
            'scheduled_at' => ['sometimes', 'date'],
            'status' => ['sometimes', 'in:scheduled,checked_in,cancelled,no_show,completed'],
            'reason' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
