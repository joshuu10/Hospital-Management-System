<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StorePaymentRequest;
use App\Http\Requests\Api\V1\UpdatePaymentRequest;
use App\Http\Resources\Api\V1\PaymentResource;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PaymentController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view invoices')->only(['index', 'show']);
        $this->middleware('permission:receive payments')->only(['store', 'update', 'destroy']);
    }

    public function index(): AnonymousResourceCollection
    {
        $payments = Payment::with(['invoice.patient', 'receivedBy'])
            ->orderBy('paid_at', 'desc')
            ->paginate(request('per_page', 15));

        return PaymentResource::collection($payments);
    }

    public function store(StorePaymentRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $payment = Payment::create([
            'invoice_id' => $validated['invoice_id'],
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'paid_at' => now(),
            'received_by' => auth()->id(),
            'reference_no' => $validated['reference_no'] ?? null,
        ]);

        $invoice = $payment->invoice;
        $paidAmount = $invoice->payments()->sum('amount');
        $status = $paidAmount >= $invoice->patient_payable ? 'paid' : 'part_paid';
        $invoice->update(['status' => $status]);

        return response()->json(new PaymentResource($payment->load('invoice', 'receivedBy')), 201);
    }

    public function show(Payment $payment): JsonResponse
    {
        return response()->json(new PaymentResource($payment->load('invoice.patient', 'receivedBy')));
    }

    public function update(UpdatePaymentRequest $request, Payment $payment): JsonResponse
    {
        $payment->update($request->validated());

        return response()->json(new PaymentResource($payment->load('invoice', 'receivedBy')));
    }

    public function destroy(Payment $payment): JsonResponse
    {
        $payment->delete();

        return response()->json(['message' => 'Payment deleted successfully'], 200);
    }
}
