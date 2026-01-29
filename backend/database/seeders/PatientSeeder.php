<?php

namespace Database\Seeders;

use App\Models\Hospital;
use App\Models\Patient;
use Illuminate\Database\Seeder;

class PatientSeeder extends Seeder
{
    public function run(): void
    {
        $hospital = Hospital::first();

        $patients = [
            [
                'patient_no' => 'PAT-000001',
                'first_name' => 'John',
                'last_name' => 'Doe',
                'dob' => '1980-05-15',
                'gender' => 'male',
                'phone' => '+1234567890',
                'email' => 'john.doe@example.com',
                'address' => '123 Main St',
                'insurance_provider' => 'Health Insurance Co',
                'insurance_no' => 'INS001',
            ],
            [
                'patient_no' => 'PAT-000002',
                'first_name' => 'Jane',
                'last_name' => 'Smith',
                'dob' => '1990-08-20',
                'gender' => 'female',
                'phone' => '+1234567891',
                'email' => 'jane.smith@example.com',
                'address' => '456 Oak Ave',
            ],
            [
                'patient_no' => 'PAT-000003',
                'first_name' => 'Michael',
                'last_name' => 'Johnson',
                'dob' => '1975-12-10',
                'gender' => 'male',
                'phone' => '+1234567892',
                'address' => '789 Pine Rd',
            ],
        ];

        foreach ($patients as $patient) {
            Patient::create([
                'hospital_id' => $hospital->id,
                ...$patient,
            ]);
        }
    }
}
