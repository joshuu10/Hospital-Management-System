<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice Receipt - {{ $invoice->invoice_no }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #333; }
        .header { text-align: center; margin-bottom: 24px; border-bottom: 1px solid #ddd; padding-bottom: 16px; }
        .logo { max-height: 60px; margin-bottom: 8px; }
        .hospital-name { font-size: 18px; font-weight: bold; }
        .hospital-meta { font-size: 10px; color: #666; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f5f5f5; }
        .text-right { text-align: right; }
        .totals { margin-top: 16px; float: right; width: 280px; }
        .totals row { display: flex; justify-content: space-between; padding: 4px 0; }
        .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #ddd; font-size: 10px; color: #666; text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        @if($hospital->logo_path && file_exists(storage_path('app/public/' . $hospital->logo_path)))
            <img src="{{ storage_path('app/public/' . $hospital->logo_path) }}" alt="Logo" class="logo">
        @endif
        <div class="hospital-name">{{ $hospital->name }}</div>
        <div class="hospital-meta">
            @if($hospital->address) {{ $hospital->address }}<br> @endif
            @if($hospital->phone) Tel: {{ $hospital->phone }} @endif
            @if($hospital->email) | {{ $hospital->email }} @endif
        </div>
    </div>

    <h2 style="margin-bottom: 8px;">Invoice Receipt</h2>
    <p><strong>Invoice No:</strong> {{ $invoice->invoice_no }}</p>
    <p><strong>Date:</strong> {{ $invoice->issued_at ? $invoice->issued_at->format('d M Y') : $invoice->created_at->format('d M Y') }}</p>
    <p><strong>Patient:</strong> {{ $invoice->patient->first_name }} {{ $invoice->patient->last_name }}
        @if($invoice->patient->patient_no) ({{ $invoice->patient->patient_no }}) @endif
    </p>

    <table>
        <thead>
            <tr>
                <th>#</th>
                <th>Description</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($invoice->items as $index => $item)
            <tr>
                <td>{{ $index + 1 }}</td>
                <td>{{ $item->description }}</td>
                <td class="text-right">{{ $item->qty }}</td>
                <td class="text-right">{{ number_format($item->unit_price, 2) }}</td>
                <td class="text-right">{{ number_format($item->line_total, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totals">
        <table style="border: none;">
            <tr style="border: none;"><td style="border: none;">Subtotal</td><td style="border: none; text-align: right;">{{ number_format($invoice->total, 2) }}</td></tr>
            @if($invoice->discount > 0)
            <tr style="border: none;"><td style="border: none;">Discount</td><td style="border: none; text-align: right;">-{{ number_format($invoice->discount, 2) }}</td></tr>
            @endif
            @if($invoice->insurance_cover > 0)
            <tr style="border: none;"><td style="border: none;">Insurance</td><td style="border: none; text-align: right;">-{{ number_format($invoice->insurance_cover, 2) }}</td></tr>
            @endif
            <tr style="border: none;"><td style="border: none;"><strong>Patient Payable</strong></td><td style="border: none; text-align: right;"><strong>{{ number_format($invoice->patient_payable, 2) }}</strong></td></tr>
            <tr style="border: none;"><td style="border: none;">Paid</td><td style="border: none; text-align: right;">{{ number_format($invoice->paid_amount, 2) }}</td></tr>
            <tr style="border: none;"><td style="border: none;">Balance</td><td style="border: none; text-align: right;">{{ number_format($invoice->balance, 2) }}</td></tr>
        </table>
    </div>

    @if($invoice->payments->count() > 0)
    <div style="clear: both; margin-top: 24px;">
        <h3 style="margin-bottom: 8px;">Payments</h3>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Method</th>
                    <th class="text-right">Amount</th>
                    <th>Reference</th>
                </tr>
            </thead>
            <tbody>
                @foreach($invoice->payments as $payment)
                <tr>
                    <td>{{ $payment->paid_at->format('d M Y H:i') }}</td>
                    <td>{{ ucfirst(str_replace('_', ' ', $payment->method)) }}</td>
                    <td class="text-right">{{ number_format($payment->amount, 2) }}</td>
                    <td>{{ $payment->reference_no ?? '-' }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    <div class="footer" style="margin-top: 48px;">
        Thank you for your business. | Generated on {{ now()->format('d M Y H:i') }}
    </div>
</body>
</html>
