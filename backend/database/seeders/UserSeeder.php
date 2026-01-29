<?php

namespace Database\Seeders;

use App\Models\Hospital;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $hospital = Hospital::first();

        // Super Admin (no hospital_id)
        $superAdmin = User::create([
            'name' => 'Super Admin',
            'email' => 'superadmin@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $superAdmin->assignRole('super_admin');

        // Hospital Admin
        $hospitalAdmin = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Hospital Admin',
            'email' => 'admin@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $hospitalAdmin->assignRole('hospital_admin');

        // Doctor
        $doctor = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Dr. John Smith',
            'email' => 'doctor@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $doctor->assignRole('doctor');

        // Nurse
        $nurse = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Nurse Jane Doe',
            'email' => 'nurse@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $nurse->assignRole('nurse');

        // Receptionist
        $receptionist = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Receptionist Bob',
            'email' => 'receptionist@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $receptionist->assignRole('receptionist');

        // Lab Technician
        $labTech = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Lab Tech Alice',
            'email' => 'labtech@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $labTech->assignRole('lab_technician');

        // Radiology Technician
        $radTech = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Radiology Tech Tom',
            'email' => 'radtech@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $radTech->assignRole('radiology_technician');

        // Pharmacist
        $pharmacist = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Pharmacist Mary',
            'email' => 'pharmacist@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $pharmacist->assignRole('pharmacist');

        // Cashier
        $cashier = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Cashier Peter',
            'email' => 'cashier@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $cashier->assignRole('cashier');

        // Accountant
        $accountant = User::create([
            'hospital_id' => $hospital->id,
            'name' => 'Accountant Sarah',
            'email' => 'accountant@hms.com',
            'password' => Hash::make('password'),
            'status' => 'active',
        ]);
        $accountant->assignRole('accountant');
    }
}
