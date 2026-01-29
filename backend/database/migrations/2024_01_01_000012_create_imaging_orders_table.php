<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('imaging_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hospital_id')->constrained()->onDelete('cascade');
            $table->foreignId('encounter_id')->constrained()->onDelete('cascade');
            $table->foreignId('ordered_by')->constrained('users')->onDelete('cascade');
            $table->string('modality')->comment('X-Ray, CT, MRI, Ultrasound, etc.');
            $table->string('body_part');
            $table->enum('status', ['ordered', 'in_progress', 'completed', 'released', 'cancelled'])->default('ordered');
            $table->text('report_summary')->nullable();
            $table->foreignId('reported_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('reported_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('imaging_orders');
    }
};
