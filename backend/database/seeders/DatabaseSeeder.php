<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            HospitalSeeder::class,
            UserSeeder::class,
            DepartmentSeeder::class,
            PatientSeeder::class,
            ServiceSeeder::class,
            DrugSeeder::class,
            AppointmentSeeder::class,
        ]);
    }
}
