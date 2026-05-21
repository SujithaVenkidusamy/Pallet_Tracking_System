<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendor_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vendor_id')->constrained('vendors')->onDelete('cascade');
            $table->foreignId('location_id')->constrained('locations')->onDelete('cascade');
            $table->tinyInteger('status')->default(1); // 0 = Inactive, 1 = Active
            $table->timestamps();

            $table->unique(['vendor_id', 'location_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vendor_locations');
    }
};
