<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Hospital;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $hospital = Hospital::first();

        $departments = [
            ['name' => 'General Medicine', 'code' => 'GM'],
            ['name' => 'Pediatrics', 'code' => 'PED'],
            ['name' => 'Cardiology', 'code' => 'CARD'],
            ['name' => 'Orthopedics', 'code' => 'ORTH'],
            ['name' => 'Emergency', 'code' => 'ER'],
            ['name' => 'Laboratory', 'code' => 'LAB'],
            ['name' => 'Radiology', 'code' => 'RAD'],
            ['name' => 'Pharmacy', 'code' => 'PHARM'],
        ];

        foreach ($departments as $dept) {
            Department::create([
                'hospital_id' => $hospital->id,
                ...$dept,
            ]);
        }
    }
}
