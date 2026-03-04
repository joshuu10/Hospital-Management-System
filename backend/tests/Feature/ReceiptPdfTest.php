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

class ReceiptPdfTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_receipt_endpoint_returns_pdf_content_type(): void
    {
        $hospital = Hospital::create(['name' => 'Test', 'code' => 'T1']);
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
            'patient_no' => 'P001',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'dob' => '1990-01-01',
            'gender' => 'male',
        ]);

        $invoice = Invoice::create([
            'hospital_id' => $hospital->id,
            'patient_id' => $patient->id,
            'invoice_no' => 'INV-001',
            'status' => 'issued',
            'total' => 100,
            'patient_payable' => 100,
        ]);

        Sanctum::actingAs($cashier);

        $response = $this->get("/api/v1/invoices/{$invoice->id}/receipt");

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'application/pdf');
    }
}
