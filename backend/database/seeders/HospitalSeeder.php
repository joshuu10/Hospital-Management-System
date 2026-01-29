<?php

namespace Database\Seeders;

use App\Models\Hospital;
use Illuminate\Database\Seeder;

class HospitalSeeder extends Seeder
{
    public function run(): void
    {
        Hospital::create([
            'name' => 'General Hospital',
            'code' => 'GH001',
            'address' => '123 Medical Street, City',
            'region' => 'Central',
            'phone' => '+1234567890',
            'email' => 'info@generalhospital.com',
            'settings' => [
                'timezone' => 'UTC',
                'currency' => 'USD',
            ],
        ]);
    }
}
