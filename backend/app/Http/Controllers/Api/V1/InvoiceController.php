<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class InvoiceController extends Controller
{
    public function index()
    {
        return Invoice::with(['patient', 'items', 'payments'])->paginate(15);
    }

    public function store()
    {
        $validated = request()->validate([
            'patient_id' => 'required|exists:patients,id',
            'encounter_id' => 'nullable|exists:encounters,id',
            'items' => 'required|array',
            'items.*.item_type' => 'required|in:service,lab,imaging,drug,other',
            'items.*.description' => 'required|string',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'insurance_cover' => 'nullable|numeric|min:0',
        ]);

        $invoice = Invoice::create([
            'hospital_id' => auth()->user()->hospital_id,
            'patient_id' => $validated['patient_id'],
            'encounter_id' => $validated['encounter_id'] ?? null,
            'invoice_no' => $this->generateInvoiceNo(),
            'discount' => $validated['discount'] ?? 0,
            'insurance_cover' => $validated['insurance_cover'] ?? 0,
        ]);

        $total = 0;
        foreach ($validated['items'] as $itemData) {
            $lineTotal = $itemData['qty'] * $itemData['unit_price'];
            $total += $lineTotal;
            $invoice->items()->create([
                ...$itemData,
                'line_total' => $lineTotal,
            ]);
        }

        $invoice->update([
            'total' => $total,
            'patient_payable' => $total - ($validated['discount'] ?? 0) - ($validated['insurance_cover'] ?? 0),
        ]);

        return response()->json($invoice->load('items'), 201);
    }

    public function issue(Invoice $invoice): JsonResponse
    {
        $invoice->update([
            'status' => 'issued',
            'issued_at' => now(),
        ]);
        return response()->json($invoice);
    }

    public function addPayment(Invoice $invoice): JsonResponse
    {
        $validated = request()->validate([
            'amount' => 'required|numeric|min:0.01',
            'method' => 'required|in:cash,mobile_money,card,bank,insurance',
            'reference_no' => 'nullable|string',
        ]);

        $payment = Payment::create([
            'invoice_id' => $invoice->id,
            'amount' => $validated['amount'],
            'method' => $validated['method'],
            'paid_at' => now(),
            'received_by' => auth()->id(),
            'reference_no' => $validated['reference_no'] ?? null,
        ]);

        $paidAmount = $invoice->paid_amount;
        $status = $paidAmount >= $invoice->patient_payable ? 'paid' : 'part_paid';
        $invoice->update(['status' => $status]);

        return response()->json($payment, 201);
    }

    public function receipt(Invoice $invoice)
    {
        // Simple PDF generation stub - would use dompdf in production
        return response()->json([
            'invoice' => $invoice->load('patient', 'items', 'payments'),
            'message' => 'PDF receipt generation - implement with dompdf',
        ]);
    }

    private function generateInvoiceNo(): string
    {
        return 'INV-' . strtoupper(Str::random(8));
    }
}
