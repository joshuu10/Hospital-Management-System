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

class RbacDenialTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_lab_tech_cannot_create_invoices(): void
    {
        $hospital = Hospital::create(['name' => 'Test', 'code' => 'T1']);
        $labTech = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Lab Tech',
            'email' => 'lab@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);
        $labTech->assignRole('lab_technician');

        Sanctum::actingAs($labTech);

        $patient = Patient::create([
            'hospital_id' => $hospital->id,
            'patient_no' => 'P001',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'dob' => '1990-01-01',
            'gender' => 'male',
        ]);

        $response = $this->postJson('/api/v1/invoices', [
            'patient_id' => $patient->id,
            'items' => [
                ['item_type' => 'service', 'description' => 'Consultation', 'qty' => 1, 'unit_price' => 100],
            ],
        ]);

        $response->assertStatus(403);
    }

    public function test_cashier_cannot_edit_patients(): void
    {
        $hospital = Hospital::create(['name' => 'Test', 'code' => 'T2']);
        $cashier = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Cashier',
            'email' => 'cashier@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);
        $cashier->assignRole('cashier');

        $patient = Patient::create([
            'hospital_id' => $hospital->id,
            'patient_no' => 'P002',
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'dob' => '1990-01-01',
            'gender' => 'female',
        ]);

        Sanctum::actingAs($cashier);

        $response = $this->putJson("/api/v1/patients/{$patient->id}", [
            'first_name' => 'Jane',
            'last_name' => 'Updated',
        ]);

        $response->assertStatus(403);
    }
}
