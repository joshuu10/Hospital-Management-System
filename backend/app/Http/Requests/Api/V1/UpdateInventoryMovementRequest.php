<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInventoryMovementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return false; // Inventory movements are typically immutable; allow no update
    }

    public function rules(): array
    {
        return [];
    }
}
