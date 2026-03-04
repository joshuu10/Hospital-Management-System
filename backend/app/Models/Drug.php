<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class Drug extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'hospital_id',
        'sku',
        'name',
        'form',
        'strength',
        'unit',
        'reorder_level',
    ];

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

    public function prescriptionItems()
    {
        return $this->hasMany(PrescriptionItem::class);
    }

    public function inventoryMovements()
    {
        return $this->morphMany(InventoryMovement::class, 'item', 'item_type', 'item_id');
    }

    public function getStockAttribute()
    {
        $in = $this->inventoryMovements()->where('movement_type', 'IN')->sum('qty');
        $out = $this->inventoryMovements()->where('movement_type', 'OUT')->sum('qty');
        $adjust = $this->inventoryMovements()->where('movement_type', 'ADJUST')->sum('qty');
        return $in - $out + $adjust;
    }

    public function isLowStock()
    {
        return $this->stock <= $this->reorder_level;
    }
}
