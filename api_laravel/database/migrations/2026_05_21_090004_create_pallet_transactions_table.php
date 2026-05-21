<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_no')->unique(); // e.g. TXN-20260521-0001
            $table->foreignId('invoice_id')->nullable()->constrained('invoices')->onDelete('set null');
            $table->foreignId('source_location_id')->constrained('locations')->onDelete('cascade');
            $table->foreignId('destination_location_id')->constrained('locations')->onDelete('cascade');
            $table->foreignId('vendor_id')->constrained('vendors')->onDelete('cascade');
            $table->foreignId('pallet_id')->constrained('pallets')->onDelete('cascade');
            $table->string('pallet_code');
            $table->integer('dispatch_qty');
            $table->integer('acknowledged_qty')->nullable();
            $table->integer('defective_qty')->default(0);
            $table->enum('status', ['IN-TRANSIT', 'DELIVERED'])->default('IN-TRANSIT');
            $table->text('dispatch_remarks')->nullable();
            $table->text('acknowledgement_remarks')->nullable();
            $table->timestamp('dispatch_at')->nullable();
            $table->timestamp('acknowledged_at')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pallet_transactions');
    }
};
