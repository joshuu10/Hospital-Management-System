<?php

namespace Database\Seeders;

use App\Models\Drug;
use App\Models\Hospital;
use App\Models\InventoryMovement;
use Illuminate\Database\Seeder;

class DrugSeeder extends Seeder
{
    public function run(): void
    {
        $hospital = Hospital::first();
        $pharmacist = \App\Models\User::where('email', 'pharmacist@hms.com')->first();

        $drugs = [
            ['sku' => 'DRG001', 'name' => 'Paracetamol', 'form' => 'Tablet', 'strength' => '500mg', 'unit' => 'tablet', 'reorder_level' => 100],
            ['sku' => 'DRG002', 'name' => 'Amoxicillin', 'form' => 'Capsule', 'strength' => '250mg', 'unit' => 'capsule', 'reorder_level' => 50],
            ['sku' => 'DRG003', 'name' => 'Ibuprofen', 'form' => 'Tablet', 'strength' => '400mg', 'unit' => 'tablet', 'reorder_level' => 75],
            ['sku' => 'DRG004', 'name' => 'Cough Syrup', 'form' => 'Syrup', 'strength' => '100ml', 'unit' => 'bottle', 'reorder_level' => 20],
        ];

        foreach ($drugs as $drug) {
            $drugModel = Drug::create([
                'hospital_id' => $hospital->id,
                ...$drug,
            ]);

            // Add initial stock
            InventoryMovement::create([
                'hospital_id' => $hospital->id,
                'item_type' => 'drug',
                'item_id' => $drugModel->id,
                'movement_type' => 'IN',
                'qty' => 500,
                'unit_cost' => 5.00,
                'performed_by' => $pharmacist->id,
                'performed_at' => now(),
            ]);
        }
    }
}
