<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public routes
    Route::post('/auth/login', [App\Http\Controllers\Api\V1\AuthController::class, 'login']);
    Route::post('/auth/forgot-password', [App\Http\Controllers\Api\V1\AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [App\Http\Controllers\Api\V1\AuthController::class, 'resetPassword']);
    
    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {
        // Auth
        Route::post('/auth/logout', [App\Http\Controllers\Api\V1\AuthController::class, 'logout']);
        Route::get('/auth/me', [App\Http\Controllers\Api\V1\AuthController::class, 'me']);
        
        // Patients
        Route::apiResource('patients', App\Http\Controllers\Api\V1\PatientController::class);
        Route::get('/patients/search', [App\Http\Controllers\Api\V1\PatientController::class, 'search']);
        Route::post('/patients/{patient}/portal-account', [App\Http\Controllers\Api\V1\PatientController::class, 'createPortalAccount']);

        // Patient Portal (patient role / linked patient only)
        Route::prefix('portal')->group(function () {
            Route::get('/me', [App\Http\Controllers\Api\V1\PortalController::class, 'me']);
            Route::get('/appointments', [App\Http\Controllers\Api\V1\PortalController::class, 'appointments']);
            Route::get('/invoices', [App\Http\Controllers\Api\V1\PortalController::class, 'invoices']);
            Route::get('/results', [App\Http\Controllers\Api\V1\PortalController::class, 'results']);
            Route::get('/prescriptions', [App\Http\Controllers\Api\V1\PortalController::class, 'prescriptions']);
        });
        
        // Appointments
        Route::apiResource('appointments', App\Http\Controllers\Api\V1\AppointmentController::class);
        Route::post('/appointments/{appointment}/check-in', [App\Http\Controllers\Api\V1\AppointmentController::class, 'checkIn']);
        
        // Queue
        Route::get('/queue', [App\Http\Controllers\Api\V1\QueueController::class, 'index']);
        Route::post('/queue/{queue}/call', [App\Http\Controllers\Api\V1\QueueController::class, 'call']);
        Route::post('/queue/{queue}/complete', [App\Http\Controllers\Api\V1\QueueController::class, 'complete']);
        
        // Encounters
        Route::apiResource('encounters', App\Http\Controllers\Api\V1\EncounterController::class);
        Route::post('/encounters/{encounter}/vitals', [App\Http\Controllers\Api\V1\EncounterController::class, 'addVitals']);
        
        // Lab Orders
        Route::apiResource('lab-orders', App\Http\Controllers\Api\V1\LabOrderController::class);
        Route::post('/lab-orders/{labOrder}/collect', [App\Http\Controllers\Api\V1\LabOrderController::class, 'collect']);
        Route::post('/lab-orders/{labOrder}/results', [App\Http\Controllers\Api\V1\LabOrderController::class, 'enterResults']);
        Route::post('/lab-orders/{labOrder}/verify', [App\Http\Controllers\Api\V1\LabOrderController::class, 'verify']);
        Route::post('/lab-orders/{labOrder}/release', [App\Http\Controllers\Api\V1\LabOrderController::class, 'release']);
        
        // Imaging Orders
        Route::apiResource('imaging-orders', App\Http\Controllers\Api\V1\ImagingOrderController::class);
        Route::post('/imaging-orders/{imagingOrder}/report', [App\Http\Controllers\Api\V1\ImagingOrderController::class, 'addReport']);
        
        // Prescriptions
        Route::apiResource('prescriptions', App\Http\Controllers\Api\V1\PrescriptionController::class);
        Route::post('/prescriptions/{prescription}/dispense', [App\Http\Controllers\Api\V1\PrescriptionController::class, 'dispense']);
        
        // Drugs
        Route::apiResource('drugs', App\Http\Controllers\Api\V1\DrugController::class);
        Route::get('/drugs/low-stock', [App\Http\Controllers\Api\V1\DrugController::class, 'lowStock']);
        
        // Inventory
        Route::apiResource('inventory-movements', App\Http\Controllers\Api\V1\InventoryMovementController::class);
        
        // Invoices
        Route::apiResource('invoices', App\Http\Controllers\Api\V1\InvoiceController::class);
        Route::post('/invoices/{invoice}/issue', [App\Http\Controllers\Api\V1\InvoiceController::class, 'issue']);
        Route::post('/invoices/{invoice}/payment', [App\Http\Controllers\Api\V1\InvoiceController::class, 'addPayment']);
        Route::get('/invoices/{invoice}/receipt', [App\Http\Controllers\Api\V1\InvoiceController::class, 'receipt']);
        
        // Payments
        Route::apiResource('payments', App\Http\Controllers\Api\V1\PaymentController::class);
        
        // Services
        Route::apiResource('services', App\Http\Controllers\Api\V1\ServiceController::class);
        
        // Admissions
        Route::apiResource('admissions', App\Http\Controllers\Api\V1\AdmissionController::class);
        Route::post('/admissions/{admission}/discharge', [App\Http\Controllers\Api\V1\AdmissionController::class, 'discharge']);
        
        // Reports
        Route::prefix('reports')->group(function () {
            Route::get('/types', [App\Http\Controllers\Api\V1\ReportController::class, 'types']);
            Route::get('/dashboard', [App\Http\Controllers\Api\V1\ReportController::class, 'dashboard']);
            Route::get('/visits', [App\Http\Controllers\Api\V1\ReportController::class, 'visits']);
            Route::get('/revenue', [App\Http\Controllers\Api\V1\ReportController::class, 'revenue']);
            Route::get('/top-services', [App\Http\Controllers\Api\V1\ReportController::class, 'topServices']);
            Route::get('/{type}/export', [App\Http\Controllers\Api\V1\ReportController::class, 'export'])
                ->where('type', 'visits|revenue|top-services|appointments|admissions|lab-orders|imaging-orders|prescriptions|inventory|invoices|payments|patients');
            Route::get('/{type}', [App\Http\Controllers\Api\V1\ReportController::class, 'show'])
                ->where('type', 'visits|revenue|top-services|appointments|admissions|lab-orders|imaging-orders|prescriptions|inventory|invoices|payments|patients');
        });
        
        // Notifications
        Route::get('/notifications', [App\Http\Controllers\Api\V1\NotificationController::class, 'index']);
        Route::post('/notifications/{notification}/read', [App\Http\Controllers\Api\V1\NotificationController::class, 'markAsRead']);
        
        // Admin routes
        Route::middleware(['role:super_admin|hospital_admin'])->group(function () {
            // Hospitals (super admin only)
            Route::middleware(['role:super_admin'])->apiResource('hospitals', App\Http\Controllers\Api\V1\HospitalController::class);
            
            // Departments
            Route::apiResource('departments', App\Http\Controllers\Api\V1\DepartmentController::class);
            
            // Users
            Route::apiResource('users', App\Http\Controllers\Api\V1\UserController::class);
            Route::post('/users/{user}/assign-role', [App\Http\Controllers\Api\V1\UserController::class, 'assignRole']);
            Route::post('/users/{user}/reset-password', [App\Http\Controllers\Api\V1\UserController::class, 'resetPassword']);
            
            // Settings
            Route::get('/settings', [App\Http\Controllers\Api\V1\SettingController::class, 'index']);
            Route::post('/settings/theme', [App\Http\Controllers\Api\V1\SettingController::class, 'updateTheme']);
            Route::post('/settings/logo', [App\Http\Controllers\Api\V1\SettingController::class, 'uploadLogo']);
        });
    });
});
