<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Update users table first to support audit fields and master mapping
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('role_id')->nullable()->after('id')->constrained('roles');
            $table->foreignId('location_id')->nullable()->after('role_id')->constrained('locations');
            $table->string('employee_code')->nullable()->unique()->after('email');
            $table->tinyInteger('status')->default(1)->after('password');
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_no')->unique();
            $table->date('inv_from_date');
            $table->date('inv_to_date');
            $table->string('plant');
            $table->foreignId('pallet_id')->constrained('pallets');
            $table->foreignId('product_id')->constrained('products');
            $table->integer('qty');
            $table->string('customer_name');
            $table->foreignId('from_location_id')->constrained('locations');
            $table->foreignId('to_location_id')->nullable()->constrained('locations');
            $table->enum('status', ['IN-TRANSIT', 'DELIVERED'])->default('IN-TRANSIT');
            $table->string('pallet_mode')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamp('sap_sync_at')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
        });

        Schema::create('pallet_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices');
            $table->string('from_status');
            $table->string('to_status');
            $table->foreignId('location_id')->constrained('locations');
            $table->foreignId('user_id')->constrained('users');
            $table->text('remarks')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users');
            $table->string('action');
            $table->string('module');
            $table->text('description')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('pallet_movements');
        Schema::dropIfExists('invoices');
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);
            $table->dropForeign(['location_id']);
            $table->dropColumn(['role_id', 'location_id', 'employee_code', 'status', 'created_by', 'updated_by']);
        });
    }
};
