<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\JsonResponse;

class ServiceController extends Controller
{
    public function index()
    {
        return Service::paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'code' => 'required|string',
            'name' => 'required|string',
            'category' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'description' => 'nullable|string',
        ]);

        $service = Service::create([
            'hospital_id' => auth()->user()->hospital_id,
            ...$validated,
        ]);

        return response()->json($service, 201);
    }
}
