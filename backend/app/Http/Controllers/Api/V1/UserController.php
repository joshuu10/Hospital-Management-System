<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreUserRequest;
use App\Http\Requests\Api\V1\UpdateUserRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $users = User::with('roles')
            ->where('hospital_id', auth()->user()->hospital_id)
            ->orderBy('name')
            ->paginate(request('per_page', 15));

        return UserResource::collection($users);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = User::create([
            'hospital_id' => auth()->user()->hospital_id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
            'status' => 'active',
        ]);

        if (!empty($validated['roles'])) {
            $user->syncRoles($validated['roles']);
        }

        return response()->json(new UserResource($user->load('roles')), 201);
    }

    public function show(User $user): JsonResponse
    {
        $this->authorizeHospital($user);
        return response()->json(new UserResource($user->load('roles', 'hospital')));
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $this->authorizeHospital($user);
        $data = $request->validated();
        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }
        if (isset($data['roles'])) {
            $user->syncRoles($data['roles']);
            unset($data['roles']);
        }
        $user->update($data);

        return response()->json(new UserResource($user->load('roles', 'hospital')));
    }

    public function destroy(User $user): JsonResponse
    {
        $this->authorizeHospital($user);
        $user->delete();

        return response()->json(['message' => 'User deleted successfully'], 200);
    }

    public function assignRole(User $user): JsonResponse
    {
        $this->authorizeHospital($user);
        $validated = request()->validate([
            'roles' => 'required|array',
            'roles.*' => 'string|exists:roles,name',
        ]);

        $user->syncRoles($validated['roles']);

        return response()->json(new UserResource($user->load('roles')));
    }

    public function resetPassword(User $user): JsonResponse
    {
        $this->authorizeHospital($user);
        $validated = request()->validate([
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user->update(['password' => Hash::make($validated['password'])]);

        return response()->json(['message' => 'Password reset successfully']);
    }

    private function authorizeHospital(User $user): void
    {
        if (auth()->user()->hospital_id !== null && $user->hospital_id !== auth()->user()->hospital_id) {
            abort(403, 'Unauthorized');
        }
    }
}
