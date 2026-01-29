<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Department;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Seeder;

class AppointmentSeeder extends Seeder
{
    public function run(): void
    {
        $doctor = User::where('email', 'doctor@hms.com')->first();
        $department = Department::where('code', 'GM')->first();
        $patients = Patient::all();

        foreach ($patients as $patient) {
            Appointment::create([
                'hospital_id' => $patient->hospital_id,
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'department_id' => $department->id,
                'scheduled_at' => now()->addDays(rand(1, 7)),
                'status' => 'scheduled',
                'reason' => 'Regular checkup',
            ]);
        }
    }
}
