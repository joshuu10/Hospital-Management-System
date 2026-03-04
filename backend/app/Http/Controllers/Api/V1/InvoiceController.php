<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreInvoiceRequest;
use App\Http\Requests\Api\V1\UpdateInvoiceRequest;
use App\Http\Resources\Api\V1\InvoiceResource;
use App\Models\Invoice;
use App\Models\Payment;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class InvoiceController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:view invoices')->only(['index', 'show', 'receipt']);
        $this->middleware('permission:create invoices')->only(['store', 'update', 'destroy', 'issue']);
        $this->middleware('permission:receive payments')->only(['addPayment']);
    }

    public function index(): \Illuminate\Http\Resources\Json\AnonymousResourceCollection
    {
        $invoices = Invoice::with(['patient', 'items', 'payments'])
            ->orderBy('created_at', 'desc')
            ->paginate(request('per_page', 15));

        return InvoiceResource::collection($invoices);
    }

    public function store(StoreInvoiceRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $invoice = DB::transaction(function () use ($validated) {
            $invoice = Invoice::create([
                'hospital_id' => auth()->user()->hospital_id,
                'patient_id' => $validated['patient_id'],
                'encounter_id' => $validated['encounter_id'] ?? null,
                'invoice_no' => $this->generateInvoiceNo(),
                'discount' => $validated['discount'] ?? 0,
                'insurance_cover' => $validated['insurance_cover'] ?? 0,
                'notes' => $validated['notes'] ?? null,
            ]);

            $total = 0;
            foreach ($validated['items'] as $itemData) {
                $lineTotal = $itemData['qty'] * $itemData['unit_price'];
                $total += $lineTotal;
                $invoice->items()->create([
                    'item_type' => $itemData['item_type'],
                    'description' => $itemData['description'],
                    'qty' => $itemData['qty'],
                    'unit_price' => $itemData['unit_price'],
                    'line_total' => $lineTotal,
                ]);
            }

            $patientPayable = $total - ($validated['discount'] ?? 0) - ($validated['insurance_cover'] ?? 0);
            $invoice->update([
                'total' => $total,
                'patient_payable' => $patientPayable,
            ]);

            return $invoice->load('items');
        });

        return response()->json(new InvoiceResource($invoice->load('patient', 'items', 'payments')), 201);
    }

    public function show(Invoice $invoice): JsonResponse
    {
        return response()->json(new InvoiceResource($invoice->load('patient', 'items', 'payments')));
    }

    public function update(UpdateInvoiceRequest $request, Invoice $invoice): JsonResponse
    {
        $invoice->update($request->validated());

        return response()->json(new InvoiceResource($invoice->load('patient', 'items', 'payments')));
    }

    public function destroy(Invoice $invoice): JsonResponse
    {
        $invoice->delete();

        return response()->json(['message' => 'Invoice deleted successfully'], 200);
    }

    public function issue(Invoice $invoice): JsonResponse
    {
        $invoice->update([
            'status' => 'issued',
            'issued_at' => now(),
        ]);

        return response()->json(new InvoiceResource($invoice->load('patient', 'items', 'payments')));
    }

    public function addPayment(Invoice $invoice): JsonResponse
    {
        $validated = request()->validate([
            'amount' => 'required|numeric|min:0.01',
            'method' => 'required|in:cash,mobile_money,card,bank,insurance',
            'reference_no' => 'nullable|string',
        ]);

        $payment = DB::transaction(function () use ($invoice, $validated) {
            $payment = Payment::create([
                'invoice_id' => $invoice->id,
                'amount' => $validated['amount'],
                'method' => $validated['method'],
                'paid_at' => now(),
                'received_by' => auth()->id(),
                'reference_no' => $validated['reference_no'] ?? null,
            ]);

            $invoice->refresh();
            $paidAmount = $invoice->payments()->sum('amount');
            $status = $paidAmount >= $invoice->patient_payable ? 'paid' : 'part_paid';
            $invoice->update(['status' => $status]);

            return $payment;
        });

        return response()->json(new \App\Http\Resources\Api\V1\PaymentResource($payment->load('receivedBy')), 201);
    }

    public function receipt(Invoice $invoice): Response
    {
        $invoice->load('patient', 'items', 'payments', 'hospital');
        $hospital = $invoice->hospital;

        $pdf = Pdf::loadView('receipts.invoice', [
            'invoice' => $invoice,
            'hospital' => $hospital,
        ]);

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="receipt-' . $invoice->invoice_no . '.pdf"',
        ]);
    }

    private function generateInvoiceNo(): string
    {
        return 'INV-' . strtoupper(Str::random(8));
    }
}
