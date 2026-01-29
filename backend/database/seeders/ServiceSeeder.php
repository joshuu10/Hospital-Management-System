<?php

namespace Database\Seeders;

use App\Models\Hospital;
use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $hospital = Hospital::first();

        $services = [
            ['code' => 'CONSULT', 'name' => 'Consultation', 'category' => 'Consultation', 'price' => 50.00],
            ['code' => 'XRAY', 'name' => 'X-Ray', 'category' => 'Imaging', 'price' => 100.00],
            ['code' => 'CT', 'name' => 'CT Scan', 'category' => 'Imaging', 'price' => 300.00],
            ['code' => 'BLOOD', 'name' => 'Blood Test', 'category' => 'Lab', 'price' => 25.00],
            ['code' => 'URINE', 'name' => 'Urine Test', 'category' => 'Lab', 'price' => 15.00],
        ];

        foreach ($services as $service) {
            Service::create([
                'hospital_id' => $hospital->id,
                ...$service,
            ]);
        }
    }
}
