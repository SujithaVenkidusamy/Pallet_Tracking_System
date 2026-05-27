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
        Schema::table('pallets', function (Blueprint $table) {
            $table->integer('no_of_bins')->default(0);
            $table->integer('no_of_inserts')->default(0);
            $table->integer('no_of_pad')->default(0);
            $table->integer('no_of_top')->default(0);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pallets', function (Blueprint $table) {
            $table->dropColumn(['no_of_bins', 'no_of_inserts', 'no_of_pad', 'no_of_top']);
        });
    }
};
