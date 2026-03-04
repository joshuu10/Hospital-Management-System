<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Department;
use App\Models\Hospital;
use App\Models\Patient;
use App\Models\Queue;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PatientWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_appointment_check_in_creates_queue_entry(): void
    {
        $hospital = Hospital::create([
            'name' => 'Test Hospital',
            'code' => 'TH001',
        ]);

        $department = Department::create([
            'hospital_id' => $hospital->id,
            'name' => 'General',
            'code' => 'GM',
        ]);

        $doctor = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Dr. Test',
            'email' => 'doctor@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);
        $doctor->assignRole('doctor');

        $patient = Patient::create([
            'hospital_id' => $hospital->id,
            'patient_no' => 'PAT-000001',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'dob' => '1990-01-01',
            'gender' => 'male',
        ]);

        $appointment = Appointment::create([
            'hospital_id' => $hospital->id,
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'department_id' => $department->id,
            'scheduled_at' => now(),
            'status' => 'scheduled',
        ]);

        Sanctum::actingAs($doctor);

        $response = $this->postJson("/api/v1/appointments/{$appointment->id}/check-in");

        $response->assertStatus(200)
            ->assertJsonStructure(['message', 'queue'])
            ->assertJson(['message' => 'Patient checked in successfully']);

        $this->assertDatabaseHas('queues', [
            'appointment_id' => $appointment->id,
            'patient_id' => $patient->id,
            'status' => 'waiting',
        ]);

        $appointment->refresh();
        $this->assertEquals('checked_in', $appointment->status);
    }
}
