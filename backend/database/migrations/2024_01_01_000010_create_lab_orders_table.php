<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lab_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hospital_id')->constrained()->onDelete('cascade');
            $table->foreignId('encounter_id')->constrained()->onDelete('cascade');
            $table->foreignId('ordered_by')->constrained('users')->onDelete('cascade');
            $table->enum('status', ['ordered', 'collected', 'in_progress', 'ready', 'released', 'cancelled'])->default('ordered');
            $table->enum('priority', ['routine', 'urgent', 'stat'])->default('routine');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lab_orders');
    }
};
