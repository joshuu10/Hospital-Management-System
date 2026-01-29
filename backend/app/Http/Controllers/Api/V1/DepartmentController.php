<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\JsonResponse;

class DepartmentController extends Controller
{
    public function index()
    {
        return Department::where('hospital_id', auth()->user()->hospital_id)->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'name' => 'required|string',
            'code' => 'required|string',
        ]);

        $department = Department::create([
            'hospital_id' => auth()->user()->hospital_id,
            ...$validated,
        ]);

        return response()->json($department, 201);
    }
}
