<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    public function index()
    {
        return [
            'hospital' => auth()->user()->hospital,
            'theme' => auth()->user()->theme_preferences,
        ];
    }

    public function updateTheme(): JsonResponse
    {
        $validated = request()->validate([
            'theme' => 'required|array',
        ]);

        auth()->user()->update(['theme_preferences' => $validated['theme']]);
        return response()->json(auth()->user()->theme_preferences);
    }

    public function uploadLogo(): JsonResponse
    {
        $validated = request()->validate([
            'logo' => 'required|image|max:2048',
        ]);

        $path = $validated['logo']->store('logos', 'public');
        auth()->user()->hospital->update(['logo_path' => $path]);

        return response()->json(['logo_path' => $path]);
    }
}
