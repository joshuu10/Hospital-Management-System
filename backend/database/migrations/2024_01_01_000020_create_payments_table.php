<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained()->onDelete('cascade');
            $table->enum('method', ['cash', 'mobile_money', 'card', 'bank', 'insurance'])->default('cash');
            $table->decimal('amount', 10, 2);
            $table->timestamp('paid_at');
            $table->foreignId('received_by')->constrained('users')->onDelete('cascade');
            $table->string('reference_no')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            
            $table->index('paid_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
