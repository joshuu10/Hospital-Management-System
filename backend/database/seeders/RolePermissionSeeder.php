<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions
        $permissions = [
            // Patients
            'view patients', 'create patients', 'edit patients', 'delete patients',
            // Appointments
            'view appointments', 'create appointments', 'edit appointments', 'cancel appointments',
            // Queue
            'view queue', 'manage queue',
            // Encounters
            'view encounters', 'create encounters', 'edit encounters',
            // Vitals
            'record vitals', 'view vitals',
            // Lab Orders
            'view lab orders', 'create lab orders', 'enter lab results', 'verify lab results', 'release lab results',
            // Imaging
            'view imaging orders', 'create imaging orders', 'report imaging',
            // Prescriptions
            'view prescriptions', 'create prescriptions', 'dispense prescriptions',
            // Drugs
            'view drugs', 'manage drugs', 'manage inventory',
            // Billing
            'view invoices', 'create invoices', 'receive payments',
            // Admissions
            'view admissions', 'admit patients', 'discharge patients',
            // Admin
            'manage hospitals', 'manage departments', 'manage users', 'manage services',
            'view reports', 'export data',
            // Portal
            'create portal account',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // Create or update roles
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions(Permission::all());

        $hospitalAdmin = Role::firstOrCreate(['name' => 'hospital_admin', 'guard_name' => 'web']);
        $hospitalAdmin->syncPermissions([
            'view patients', 'create patients', 'edit patients',
            'view appointments', 'create appointments', 'edit appointments',
            'view queue', 'manage queue',
            'view encounters', 'view vitals',
            'view lab orders', 'view imaging orders', 'view prescriptions',
            'view drugs', 'manage drugs', 'manage inventory',
            'view invoices', 'create invoices', 'receive payments',
            'view admissions', 'admit patients', 'discharge patients',
            'manage departments', 'manage users', 'manage services',
            'view reports', 'export data',
            'create portal account',
        ]);

        $doctor = Role::firstOrCreate(['name' => 'doctor', 'guard_name' => 'web']);
        $doctor->syncPermissions([
            'view patients', 'create patients', 'edit patients',
            'view appointments', 'create appointments',
            'view queue', 'manage queue',
            'view encounters', 'create encounters', 'edit encounters',
            'view vitals',
            'view lab orders', 'create lab orders',
            'view imaging orders', 'create imaging orders',
            'view prescriptions', 'create prescriptions',
            'view admissions', 'admit patients', 'discharge patients',
            'view reports',
        ]);

        $nurse = Role::firstOrCreate(['name' => 'nurse', 'guard_name' => 'web']);
        $nurse->syncPermissions([
            'view patients',
            'view appointments',
            'view queue',
            'view encounters', 'create encounters',
            'record vitals', 'view vitals',
            'view reports',
        ]);

        $receptionist = Role::firstOrCreate(['name' => 'receptionist', 'guard_name' => 'web']);
        $receptionist->syncPermissions([
            'view patients', 'create patients', 'edit patients',
            'view appointments', 'create appointments', 'edit appointments',
            'view queue', 'manage queue',
            'create portal account',
            'view reports',
        ]);

        $labTech = Role::firstOrCreate(['name' => 'lab_technician', 'guard_name' => 'web']);
        $labTech->syncPermissions([
            'view lab orders', 'enter lab results', 'verify lab results', 'release lab results',
        ]);

        $radiologyTech = Role::firstOrCreate(['name' => 'radiology_technician', 'guard_name' => 'web']);
        $radiologyTech->syncPermissions([
            'view imaging orders', 'report imaging',
        ]);

        $pharmacist = Role::firstOrCreate(['name' => 'pharmacist', 'guard_name' => 'web']);
        $pharmacist->syncPermissions([
            'view prescriptions', 'dispense prescriptions',
            'view drugs', 'manage drugs', 'manage inventory',
        ]);

        $cashier = Role::firstOrCreate(['name' => 'cashier', 'guard_name' => 'web']);
        $cashier->syncPermissions([
            'view invoices', 'create invoices', 'receive payments',
        ]);

        $accountant = Role::firstOrCreate(['name' => 'accountant', 'guard_name' => 'web']);
        $accountant->syncPermissions([
            'view invoices',
            'view reports', 'export data',
        ]);

        $patient = Role::firstOrCreate(['name' => 'patient', 'guard_name' => 'web']);
        $patient->syncPermissions([
            'view patients', // Own profile only
        ]);
    }
}
