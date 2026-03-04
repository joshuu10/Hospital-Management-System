<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'amount' => 'sometimes|numeric|min:0.01',
            'method' => 'sometimes|in:cash,mobile_money,card,bank,insurance',
            'reference_no' => 'nullable|string|max:100',
        ];
    }
}
