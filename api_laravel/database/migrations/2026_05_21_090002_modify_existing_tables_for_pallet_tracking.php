<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Modify locations table
        Schema::table('locations', function (Blueprint $table) {
            $table->foreignId('location_type_id')->nullable()->after('id')->constrained('location_types')->onDelete('set null');
            $table->string('address_city')->nullable()->after('location_code');
            $table->string('address_district')->nullable()->after('address_city');
            $table->string('address_region')->nullable()->after('address_district');
        });

        // 2. Modify pallets table
        Schema::table('pallets', function (Blueprint $table) {
            $table->foreignId('location_id')->nullable()->after('id')->constrained('locations')->onDelete('set null');
            $table->foreignId('pallet_type_id')->nullable()->after('location_id')->constrained('pallet_types')->onDelete('set null');
        });

        // 3. Modify vendors table
        Schema::table('vendors', function (Blueprint $table) {
            $table->string('vendor_code')->nullable()->unique()->after('id');
            $table->string('contact_person')->nullable()->after('name');
            $table->string('mobile_no')->nullable()->after('contact_person');
            $table->text('address')->nullable()->after('email');
            
            // Drop location_id
            $table->dropForeign(['location_id']);
            $table->dropColumn('location_id');
        });

        // 4. Modify users table
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('vendor_id')->nullable()->after('location_id')->constrained('vendors')->onDelete('set null');
        });

        // 5. Modify invoices table
        Schema::table('invoices', function (Blueprint $table) {
            $table->foreignId('vendor_id')->nullable()->after('to_location_id')->constrained('vendors')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->dropForeign(['vendor_id']);
            $table->dropColumn('vendor_id');
        });

        Schema::table('users', function (Blueprint $table) {

            $table->dropForeign(['vendor_id']);
            $table->dropColumn('vendor_id');
        });

        Schema::table('vendors', function (Blueprint $table) {
            $table->unsignedBigInteger('location_id')->nullable()->after('role_id');
            $table->foreign('location_id')->references('id')->on('locations')->onDelete('set null');
            
            $table->dropColumn(['vendor_code', 'contact_person', 'mobile_no', 'address']);
        });

        Schema::table('pallets', function (Blueprint $table) {
            $table->dropForeign(['pallet_type_id']);
            $table->dropForeign(['location_id']);
            $table->dropColumn(['pallet_type_id', 'location_id']);
        });

        Schema::table('locations', function (Blueprint $table) {
            $table->dropForeign(['location_type_id']);
            $table->dropColumn(['location_type_id', 'address_city', 'address_district', 'address_region']);
        });
    }
};
