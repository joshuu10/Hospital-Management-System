<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Patient;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class StorePatientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'dob' => ['required', 'date', 'before:today'],
            'gender' => ['required', 'in:male,female,other'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'next_of_kin' => ['nullable', 'string', 'max:255'],
            'next_of_kin_phone' => ['nullable', 'string', 'max:20'],
            'insurance_provider' => ['nullable', 'string', 'max:255'],
            'insurance_no' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'hospital_id' => Auth::user()->hospital_id,
            'patient_no' => $this->generatePatientNo(),
        ]);
    }

    private function generatePatientNo(): string
    {
        $hospitalId = Auth::user()->hospital_id;
        $lastPatient = Patient::where('hospital_id', $hospitalId)
            ->orderBy('id', 'desc')
            ->first();
        
        $number = $lastPatient ? ((int) substr($lastPatient->patient_no, -6)) + 1 : 1;
        
        return 'PAT-' . str_pad($number, 6, '0', STR_PAD_LEFT);
    }
}
