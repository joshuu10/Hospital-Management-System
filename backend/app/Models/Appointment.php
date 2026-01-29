<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class Appointment extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'hospital_id',
        'patient_id',
        'doctor_id',
        'department_id',
        'scheduled_at',
        'status',
        'reason',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
        ];
    }

    protected static function booted()
    {
        static::addGlobalScope('hospital', function (Builder $builder) {
            if (auth()->check() && auth()->user()->hospital_id) {
                $builder->where('hospital_id', auth()->user()->hospital_id);
            }
        });
    }

    public function hospital()
    {
        return $this->belongsTo(Hospital::class);
    }

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor()
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function queue()
    {
        return $this->hasOne(Queue::class);
    }

    public function encounter()
    {
        return $this->hasOne(Encounter::class);
    }
}
