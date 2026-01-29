<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class InventoryMovement extends Model
{
    use HasFactory;

    protected $fillable = [
        'hospital_id',
        'store',
        'item_type',
        'item_id',
        'movement_type',
        'qty',
        'unit_cost',
        'ref_table',
        'ref_id',
        'performed_by',
        'performed_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'performed_at' => 'datetime',
            'unit_cost' => 'decimal:2',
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

    public function performedBy()
    {
        return $this->belongsTo(User::class, 'performed_by');
    }

    public function item()
    {
        return $this->morphTo('item', 'item_type', 'item_id');
    }
}
