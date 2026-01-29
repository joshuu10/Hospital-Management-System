<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Hospital;
use Illuminate\Http\JsonResponse;

class HospitalController extends Controller
{
    public function index()
    {
        return Hospital::paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'name' => 'required|string',
            'code' => 'required|string|unique:hospitals,code',
            'address' => 'nullable|string',
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
        ]);

        return response()->json(Hospital::create($validated), 201);
    }

    public function show(Hospital $hospital)
    {
        return response()->json($hospital);
    }

    public function update(Hospital $hospital)
    {
        $validated = request()->validate([
            'name' => 'sometimes|required|string',
            'code' => 'sometimes|required|string|unique:hospitals,code,' . $hospital->id,
            'address' => 'nullable|string',
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
        ]);

        $hospital->update($validated);
        return response()->json($hospital);
    }
}
