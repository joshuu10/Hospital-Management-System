<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vital extends Model
{
    use HasFactory;

    protected $fillable = [
        'encounter_id',
        'nurse_id',
        'recorded_at',
        'temp',
        'bp_systolic',
        'bp_diastolic',
        'pulse',
        'resp_rate',
        'spo2',
        'weight',
        'height',
        'bmi',
    ];

    protected function casts(): array
    {
        return [
            'recorded_at' => 'datetime',
            'temp' => 'decimal:2',
            'weight' => 'decimal:2',
            'height' => 'decimal:2',
            'bmi' => 'decimal:2',
        ];
    }

    public function encounter()
    {
        return $this->belongsTo(Encounter::class);
    }

    public function nurse()
    {
        return $this->belongsTo(User::class, 'nurse_id');
    }
}
