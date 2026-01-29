<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;

class PaymentController extends Controller
{
    public function index()
    {
        return Payment::with(['invoice.patient', 'receivedBy'])->paginate(15);
    }

    public function show(Payment $payment)
    {
        return response()->json($payment->load('invoice', 'receivedBy'));
    }
}
