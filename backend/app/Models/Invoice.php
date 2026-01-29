<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'hospital_id',
        'patient_id',
        'encounter_id',
        'invoice_no',
        'status',
        'total',
        'discount',
        'insurance_cover',
        'patient_payable',
        'issued_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'total' => 'decimal:2',
            'discount' => 'decimal:2',
            'insurance_cover' => 'decimal:2',
            'patient_payable' => 'decimal:2',
            'issued_at' => 'datetime',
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

    public function encounter()
    {
        return $this->belongsTo(Encounter::class);
    }

    public function items()
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function getPaidAmountAttribute()
    {
        return $this->payments()->sum('amount');
    }

    public function getBalanceAttribute()
    {
        return $this->patient_payable - $this->paid_amount;
    }
}
