<?php

namespace App\Providers;

use App\Models\Drug;
use App\Repositories\AppointmentRepository;
use App\Repositories\PatientRepository;
use App\Repositories\QueueRepository;
use App\Services\AppointmentService;
use App\Services\PatientService;
use App\Services\QueueService;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PatientRepository::class, fn () => new PatientRepository(new \App\Models\Patient));
        $this->app->singleton(PatientService::class, fn ($app) => new PatientService($app->make(PatientRepository::class)));

        $this->app->singleton(AppointmentRepository::class, fn () => new AppointmentRepository(new \App\Models\Appointment));
        $this->app->singleton(AppointmentService::class, fn ($app) => new AppointmentService($app->make(AppointmentRepository::class)));

        $this->app->singleton(QueueRepository::class, fn () => new QueueRepository(new \App\Models\Queue));
        $this->app->singleton(QueueService::class, fn ($app) => new QueueService($app->make(QueueRepository::class)));
    }

    public function boot(): void
    {
        Relation::morphMap([
            'drug' => Drug::class,
        ]);
    }
}
