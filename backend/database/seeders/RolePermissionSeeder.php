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
            'view lab orders', 'create lab orders', 'enter lab results', 'verify lab results',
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
        ];

        foreach ($permissions as $permission) {
            Permission::create(['name' => $permission, 'guard_name' => 'web']);
        }

        // Create roles
        $superAdmin = Role::create(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->givePermissionTo(Permission::all());

        $hospitalAdmin = Role::create(['name' => 'hospital_admin', 'guard_name' => 'web']);
        $hospitalAdmin->givePermissionTo([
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
        ]);

        $doctor = Role::create(['name' => 'doctor', 'guard_name' => 'web']);
        $doctor->givePermissionTo([
            'view patients', 'create patients', 'edit patients',
            'view appointments', 'create appointments',
            'view queue', 'manage queue',
            'view encounters', 'create encounters', 'edit encounters',
            'view vitals',
            'view lab orders', 'create lab orders',
            'view imaging orders', 'create imaging orders',
            'view prescriptions', 'create prescriptions',
            'view admissions', 'admit patients', 'discharge patients',
        ]);

        $nurse = Role::create(['name' => 'nurse', 'guard_name' => 'web']);
        $nurse->givePermissionTo([
            'view patients',
            'view appointments',
            'view queue',
            'view encounters', 'create encounters',
            'record vitals', 'view vitals',
        ]);

        $receptionist = Role::create(['name' => 'receptionist', 'guard_name' => 'web']);
        $receptionist->givePermissionTo([
            'view patients', 'create patients', 'edit patients',
            'view appointments', 'create appointments', 'edit appointments',
            'view queue', 'manage queue',
        ]);

        $labTech = Role::create(['name' => 'lab_technician', 'guard_name' => 'web']);
        $labTech->givePermissionTo([
            'view lab orders', 'enter lab results', 'verify lab results',
        ]);

        $radiologyTech = Role::create(['name' => 'radiology_technician', 'guard_name' => 'web']);
        $radiologyTech->givePermissionTo([
            'view imaging orders', 'report imaging',
        ]);

        $pharmacist = Role::create(['name' => 'pharmacist', 'guard_name' => 'web']);
        $pharmacist->givePermissionTo([
            'view prescriptions', 'dispense prescriptions',
            'view drugs', 'manage drugs', 'manage inventory',
        ]);

        $cashier = Role::create(['name' => 'cashier', 'guard_name' => 'web']);
        $cashier->givePermissionTo([
            'view invoices', 'create invoices', 'receive payments',
        ]);

        $accountant = Role::create(['name' => 'accountant', 'guard_name' => 'web']);
        $accountant->givePermissionTo([
            'view invoices',
            'view reports', 'export data',
        ]);

        $patient = Role::create(['name' => 'patient', 'guard_name' => 'web']);
        $patient->givePermissionTo([
            'view patients', // Own profile only
        ]);
    }
}
