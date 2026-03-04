<?php

namespace Tests\Feature;

use App\Models\Hospital;
use App\Models\Invoice;
use App\Models\Patient;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PatientPortalIsolationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_patient_cannot_see_other_patients_invoices(): void
    {
        $hospital = Hospital::create(['name' => 'Test', 'code' => 'T1']);

        $patientUser = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Patient One',
            'email' => 'patient1@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);
        $patientUser->assignRole('patient');

        $patient1 = Patient::create([
            'hospital_id' => $hospital->id,
            'user_id' => $patientUser->id,
            'patient_no' => 'P001',
            'first_name' => 'Patient',
            'last_name' => 'One',
            'dob' => '1990-01-01',
            'gender' => 'male',
        ]);

        $patient2 = Patient::create([
            'hospital_id' => $hospital->id,
            'patient_no' => 'P002',
            'first_name' => 'Other',
            'last_name' => 'Patient',
            'dob' => '1985-01-01',
            'gender' => 'female',
        ]);

        $invoiceForOther = Invoice::create([
            'hospital_id' => $hospital->id,
            'patient_id' => $patient2->id,
            'invoice_no' => 'INV-OTHER',
            'status' => 'issued',
            'total' => 100,
            'patient_payable' => 100,
        ]);

        Sanctum::actingAs($patientUser);

        $response = $this->getJson('/api/v1/portal/invoices');

        $response->assertStatus(200);
        $data = $response->json('data') ?? $response->json();
        $ids = is_array($data) ? array_column($data, 'id') : [];
        $this->assertNotContains($invoiceForOther->id, $ids);
    }
}
