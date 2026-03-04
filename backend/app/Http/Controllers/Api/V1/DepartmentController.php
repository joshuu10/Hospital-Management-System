<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreDepartmentRequest;
use App\Http\Requests\Api\V1\UpdateDepartmentRequest;
use App\Http\Resources\Api\V1\DepartmentResource;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DepartmentController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $departments = Department::where('hospital_id', auth()->user()->hospital_id)
            ->orderBy('name')
            ->paginate(request('per_page', 15));

        return DepartmentResource::collection($departments);
    }

    public function store(StoreDepartmentRequest $request): JsonResponse
    {
        $department = Department::create([
            'hospital_id' => auth()->user()->hospital_id,
            ...$request->validated(),
        ]);

        return response()->json(new DepartmentResource($department), 201);
    }

    public function show(Department $department): JsonResponse
    {
        $this->authorizeHospital($department);
        return response()->json(new DepartmentResource($department));
    }

    public function update(UpdateDepartmentRequest $request, Department $department): JsonResponse
    {
        $this->authorizeHospital($department);
        $department->update($request->validated());

        return response()->json(new DepartmentResource($department));
    }

    public function destroy(Department $department): JsonResponse
    {
        $this->authorizeHospital($department);
        $department->delete();

        return response()->json(['message' => 'Department deleted successfully'], 200);
    }

    private function authorizeHospital(Department $department): void
    {
        if ($department->hospital_id !== auth()->user()->hospital_id) {
            abort(403, 'Unauthorized');
        }
    }
}
