<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('pallet_transactions', function (Blueprint $table) {
            $table->string('dc_no')->nullable()->unique()->after('invoice_id');
            $table->date('dc_date')->nullable()->after('dc_no');
            $table->string('dc_type')->nullable()->after('dc_date');
        });

        Schema::table('pallet_movements', function (Blueprint $table) {
            $table->dropForeign(['invoice_id']);
            $table->unsignedBigInteger('invoice_id')->nullable()->change();
            $table->foreign('invoice_id')->references('id')->on('invoices')->onDelete('set null');
            $table->foreignId('pallet_transaction_id')->nullable()->after('invoice_id')->constrained('pallet_transactions')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pallet_movements', function (Blueprint $table) {
            $table->dropForeign(['pallet_transaction_id']);
            $table->dropColumn('pallet_transaction_id');
            $table->dropForeign(['invoice_id']);
            $table->unsignedBigInteger('invoice_id')->nullable(false)->change();
            $table->foreign('invoice_id')->references('id')->on('invoices')->onDelete('cascade');
        });

        Schema::table('pallet_transactions', function (Blueprint $table) {
            $table->dropColumn(['dc_no', 'dc_date', 'dc_type']);
        });
    }
};
