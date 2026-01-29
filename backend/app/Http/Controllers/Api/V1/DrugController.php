<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Drug;
use Illuminate\Http\JsonResponse;

class DrugController extends Controller
{
    public function index()
    {
        return Drug::paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'sku' => 'required|string|unique:drugs,sku',
            'name' => 'required|string',
            'form' => 'nullable|string',
            'strength' => 'nullable|string',
            'unit' => 'nullable|string',
            'reorder_level' => 'nullable|integer|min:0',
        ]);

        $drug = Drug::create([
            'hospital_id' => auth()->user()->hospital_id,
            ...$validated,
        ]);

        return response()->json($drug, 201);
    }

    public function lowStock()
    {
        return Drug::get()->filter(fn($drug) => $drug->isLowStock())->values();
    }
}
