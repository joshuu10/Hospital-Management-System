<?php

namespace Tests\Feature;

use App\Models\Encounter;
use App\Models\Hospital;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\User;
use App\Models\Drug;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DispenseStockTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_dispense_prevents_negative_stock(): void
    {
        $hospital = Hospital::create(['name' => 'Test', 'code' => 'T1']);
        $pharmacist = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Pharmacist',
            'email' => 'pharmacist@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);
        $pharmacist->assignRole('pharmacist');

        $patient = Patient::create([
            'hospital_id' => $hospital->id,
            'patient_no' => 'P001',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'dob' => '1990-01-01',
            'gender' => 'male',
        ]);

        $doctor = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Doctor',
            'email' => 'doctor@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);
        $doctor->assignRole('doctor');

        $drug = Drug::create([
            'hospital_id' => $hospital->id,
            'sku' => 'DRUG001',
            'name' => 'Test Drug',
            'reorder_level' => 5,
        ]);

        $encounter = Encounter::create([
            'hospital_id' => $hospital->id,
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'started_at' => now(),
        ]);

        $prescription = Prescription::create([
            'hospital_id' => $hospital->id,
            'encounter_id' => $encounter->id,
            'prescribed_by' => $doctor->id,
        ]);

        PrescriptionItem::create([
            'prescription_id' => $prescription->id,
            'drug_id' => $drug->id,
            'dose' => '1 tab',
            'frequency' => 'twice daily',
            'duration_days' => 7,
            'qty' => 100,
        ]);

        Sanctum::actingAs($pharmacist);

        $response = $this->postJson("/api/v1/prescriptions/{$prescription->id}/dispense");

        $response->assertStatus(422);
        $response->assertJsonFragment(['message' => 'Insufficient stock']);
    }
}
