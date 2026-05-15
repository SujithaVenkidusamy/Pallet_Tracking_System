<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\Location;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Locations
        $loc1 = Location::create(['plant_location' => 'Coimbatore', 'location_code' => 'CBE-01']);
        $loc2 = Location::create(['plant_location' => 'Chennai', 'location_code' => 'MAA-01']);

        // Roles
        $superAdmin = Role::create([
            'role_name' => 'Super Admin',
            'role_code' => 'SUPER_ADMIN',
            'permissions' => ['*']
        ]);
        
        $admin = Role::create([
            'role_name' => 'Admin',
            'role_code' => 'ADMIN',
            'permissions' => ['manage_inventory', 'view_reports']
        ]);

        $vendor = Role::create([
            'role_name' => 'Vendor',
            'role_code' => 'VENDOR',
            'permissions' => ['update_status', 'stock_transfer']
        ]);

        // Pallets
        $p1 = \App\Models\Pallet::create(['pallet_code' => 'PALLET-1', 'pallet_name' => 'Steel Pallet 01']);
        $p2 = \App\Models\Pallet::create(['pallet_code' => 'PALLET-2', 'pallet_name' => 'Wooden Pallet 02']);
        $p3 = \App\Models\Pallet::create(['pallet_code' => 'PALLET-3', 'pallet_name' => 'Plastic Pallet 03']);

        // Products
        $prod1 = \App\Models\Product::create(['product_code' => 'PRD001', 'product_name' => 'Industrial Strength Adhesive', 'uom' => 'EA']);
        $prod2 = \App\Models\Product::create(['product_code' => 'PRD002', 'product_name' => 'Heavy Duty Work Gloves', 'uom' => 'PR']);
        $prod3 = \App\Models\Product::create(['product_code' => 'PRD003', 'product_name' => 'Standard Pallet Jack', 'uom' => 'EA']);

        // Invoices (Mock SAP Data)
        \App\Models\Invoice::create([
            'invoice_no' => 'INV-SAP-101',
            'inv_from_date' => '2024-06-05',
            'inv_to_date' => '2024-06-10',
            'plant' => 'P-01',
            'pallet_id' => $p1->id,
            'product_id' => $prod1->id,
            'qty' => 24,
            'customer_name' => 'TATA',
            'from_location_id' => $loc1->id,
            'to_location_id' => $loc2->id,
            'status' => 'IN-TRANSIT',
            'pallet_mode' => 'LOADED',
            'remarks' => 'Fragile items, handle with care'
        ]);

        \App\Models\Invoice::create([
            'invoice_no' => 'INV-SAP-102',
            'inv_from_date' => '2024-06-06',
            'inv_to_date' => '2024-06-12',
            'plant' => 'P-02',
            'pallet_id' => $p2->id,
            'product_id' => $prod2->id,
            'qty' => 150,
            'customer_name' => 'Apache',
            'from_location_id' => $loc2->id,
            'to_location_id' => $loc1->id,
            'status' => 'IN-TRANSIT',
            'pallet_mode' => 'LOADED',
            'remarks' => '-'
        ]);

        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@pallet.com',
            'password' => Hash::make('password'),
            'employee_code' => 'EMP001',
            'role_id' => $superAdmin->id,
            'location_id' => $loc1->id,
        ]);

        User::create([
            'name' => 'Vendor User',
            'email' => 'vendor@pallet.com',
            'password' => Hash::make('password'),
            'employee_code' => 'VEND001',
            'role_id' => $vendor->id,
            'location_id' => $loc2->id,
        ]);
    }
}
