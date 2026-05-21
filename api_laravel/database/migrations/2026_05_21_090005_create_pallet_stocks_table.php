<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pallet_stocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pallet_id')->constrained('pallets')->onDelete('cascade');
            $table->string('pallet_code');
            $table->string('pallet_name');
            $table->foreignId('location_id')->nullable()->constrained('locations')->onDelete('cascade');
            $table->foreignId('vendor_id')->nullable()->constrained('vendors')->onDelete('cascade');
            $table->integer('curr_stock')->default(0);
            $table->integer('in_transit')->default(0);
            $table->integer('defective')->default(0);
            $table->timestamps();

            // Unique constraint on pallet, location, vendor combination.
            // (Note: in relational databases, nullable columns in unique keys behave differently,
            // but we can enforce it programmatically and handle database-level safety.)
            $table->unique(['pallet_id', 'location_id', 'vendor_id'], 'pallet_loc_vendor_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pallet_stocks');
    }
};
