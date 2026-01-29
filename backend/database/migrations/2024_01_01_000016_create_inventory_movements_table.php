<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hospital_id')->constrained()->onDelete('cascade');
            $table->string('store')->default('main');
            $table->string('item_type')->default('drug');
            $table->unsignedBigInteger('item_id');
            $table->enum('movement_type', ['IN', 'OUT', 'ADJUST'])->default('IN');
            $table->integer('qty');
            $table->decimal('unit_cost', 10, 2)->nullable();
            $table->string('ref_table')->nullable()->comment('Reference table (e.g., prescriptions, adjustments)');
            $table->unsignedBigInteger('ref_id')->nullable();
            $table->foreignId('performed_by')->constrained('users')->onDelete('cascade');
            $table->timestamp('performed_at');
            $table->text('notes')->nullable();
            $table->timestamps();
            
            $table->index(['item_type', 'item_id']);
            $table->index('performed_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_movements');
    }
};
