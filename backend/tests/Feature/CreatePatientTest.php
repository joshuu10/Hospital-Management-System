<?php

namespace Tests\Feature;

use App\Models\Hospital;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CreatePatientTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('migrate', ['--env' => 'testing']);
    }

    public function test_authenticated_user_can_create_patient(): void
    {
        $hospital = Hospital::create([
            'name' => 'Test Hospital',
            'code' => 'TH001',
        ]);

        $user = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Receptionist',
            'email' => 'reception@test.com',
            'password' => bcrypt('password'),
            'status' => 'active',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/patients', [
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'dob' => '1995-05-20',
            'gender' => 'female',
            'phone' => '+1234567890',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['data' => ['id', 'patient_no', 'first_name', 'last_name', 'dob', 'gender']])
            ->assertJsonPath('data.first_name', 'Jane')
            ->assertJsonPath('data.last_name', 'Doe');

        $this->assertDatabaseHas('patients', [
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'hospital_id' => $hospital->id,
        ]);
    }
}
