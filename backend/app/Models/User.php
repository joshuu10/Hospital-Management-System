<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles, SoftDeletes, LogsActivity;

    protected $fillable = [
        'hospital_id',
        'name',
        'email',
        'phone',
        'password',
        'status',
        'last_login_at',
        'theme_preferences',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'last_login_at' => 'datetime',
            'theme_preferences' => 'array',
        ];
    }

    /** Spatie Permission: use 'web' guard so API (Sanctum) users get correct roles/permissions */
    public function getDefaultGuardName(): string
    {
        return 'web';
    }

    public function hospital()
    {
        return $this->belongsTo(Hospital::class);
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'doctor_id');
    }

    public function encounters()
    {
        return $this->hasMany(Encounter::class, 'doctor_id');
    }

    public function patient()
    {
        return $this->hasOne(Patient::class);
    }

    public function nurseEncounters()
    {
        return $this->hasMany(Encounter::class, 'nurse_id');
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new ResetPasswordNotification($token));
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'email', 'status', 'hospital_id'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }
}
