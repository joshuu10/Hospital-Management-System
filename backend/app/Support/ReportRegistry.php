<?php

namespace App\Support;

class ReportRegistry
{
    public const REPORTS = [
        'visits' => [
            'title' => 'Visits & Encounters',
            'description' => 'Daily encounter volume and trends',
            'roles' => ['super_admin', 'hospital_admin', 'doctor', 'nurse'],
            'permission' => 'view reports',
        ],
        'revenue' => [
            'title' => 'Revenue',
            'description' => 'Billing revenue over time',
            'roles' => ['super_admin', 'hospital_admin', 'cashier', 'accountant'],
            'permission' => 'view reports',
        ],
        'top-services' => [
            'title' => 'Top Services',
            'description' => 'Highest revenue services and procedures',
            'roles' => ['super_admin', 'hospital_admin', 'accountant'],
            'permission' => 'view reports',
        ],
        'appointments' => [
            'title' => 'Appointments',
            'description' => 'Scheduled visits and check-ins',
            'roles' => ['super_admin', 'hospital_admin', 'doctor', 'nurse', 'receptionist'],
            'permission' => 'view reports',
        ],
        'admissions' => [
            'title' => 'Admissions',
            'description' => 'Inpatient admissions and discharges',
            'roles' => ['super_admin', 'hospital_admin', 'doctor'],
            'permission' => 'view reports',
        ],
        'lab-orders' => [
            'title' => 'Lab Orders',
            'description' => 'Laboratory order pipeline and volume',
            'roles' => ['super_admin', 'hospital_admin', 'doctor', 'lab_technician'],
            'permission' => null,
        ],
        'imaging-orders' => [
            'title' => 'Imaging Orders',
            'description' => 'Radiology orders by modality and status',
            'roles' => ['super_admin', 'hospital_admin', 'doctor', 'radiology_technician'],
            'permission' => null,
        ],
        'prescriptions' => [
            'title' => 'Prescriptions',
            'description' => 'Prescription volume and dispensing status',
            'roles' => ['super_admin', 'hospital_admin', 'doctor', 'pharmacist'],
            'permission' => null,
        ],
        'inventory' => [
            'title' => 'Inventory',
            'description' => 'Stock movements and low-stock alerts',
            'roles' => ['super_admin', 'hospital_admin', 'pharmacist'],
            'permission' => null,
        ],
        'invoices' => [
            'title' => 'Invoices',
            'description' => 'Invoice status and outstanding balances',
            'roles' => ['super_admin', 'hospital_admin', 'cashier', 'accountant'],
            'permission' => 'view invoices',
        ],
        'payments' => [
            'title' => 'Payments',
            'description' => 'Collections by method and date',
            'roles' => ['super_admin', 'hospital_admin', 'cashier', 'accountant'],
            'permission' => 'view invoices',
        ],
        'patients' => [
            'title' => 'Patient Registrations',
            'description' => 'New patient registrations over time',
            'roles' => ['super_admin', 'hospital_admin', 'receptionist'],
            'permission' => 'view reports',
        ],
    ];

    public static function availableForUser($user): array
    {
        $roleNames = $user->getRoleNames()->toArray();
        $isSuperAdmin = in_array('super_admin', $roleNames, true);

        $available = [];
        foreach (self::REPORTS as $key => $meta) {
            if ($isSuperAdmin) {
                $available[$key] = $meta;
                continue;
            }

            $roleMatch = ! empty(array_intersect($roleNames, $meta['roles']));
            if (! $roleMatch) {
                continue;
            }

            if ($meta['permission'] && ! $user->can($meta['permission'])) {
                continue;
            }

            $available[$key] = $meta;
        }

        return $available;
    }

    public static function userCanAccess($user, string $type): bool
    {
        return array_key_exists($type, self::availableForUser($user));
    }
}
