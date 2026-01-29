<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return User::with('roles')->where('hospital_id', auth()->user()->hospital_id)->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string',
            'password' => 'required|string|min:8',
            'roles' => 'nullable|array',
        ]);

        $user = User::create([
            'hospital_id' => auth()->user()->hospital_id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
        ]);

        if (isset($validated['roles'])) {
            $user->assignRole($validated['roles']);
        }

        return response()->json($user->load('roles'), 201);
    }

    public function assignRole(User $user): JsonResponse
    {
        $validated = request()->validate([
            'roles' => 'required|array',
        ]);

        $user->syncRoles($validated['roles']);
        return response()->json($user->load('roles'));
    }

    public function resetPassword(User $user): JsonResponse
    {
        $validated = request()->validate([
            'password' => 'required|string|min:8',
        ]);

        $user->update(['password' => Hash::make($validated['password'])]);
        return response()->json(['message' => 'Password reset successfully']);
    }
}
