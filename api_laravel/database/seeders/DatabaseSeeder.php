<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\Location;
use App\Models\Pallet;
use App\Models\Product;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Clear all tables before seeding (handling foreign keys)
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        User::truncate();
        \App\Models\Vendor::truncate();
        Product::truncate();
        Warehouse::truncate();
        Location::truncate();
        Role::truncate();
        Pallet::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 1. Roles
        $roles = [
            ['role_name' => 'Super Admin', 'role_code' => 'SUPER_ADMIN', 'status' => 1],
            ['role_name' => 'Admin', 'role_code' => 'ADMIN', 'status' => 1],
            ['role_name' => 'User', 'role_code' => 'USER', 'status' => 1],
            ['role_name' => 'Vendor', 'role_code' => 'VENDOR', 'status' => 1],
        ];

        foreach ($roles as $role) {
            Role::create($role);
        }

        $superAdminRole = Role::where('role_code', 'SUPER_ADMIN')->first();
        $adminRole = Role::where('role_code', 'ADMIN')->first();
        $userRole = Role::where('role_code', 'USER')->first();
        $vendorRole = Role::where('role_code', 'VENDOR')->first();

        // 2. Locations (Plant Locations)
        $loc1 = Location::create(['location_name' => 'Coimbatore Hub', 'location_code' => 'CBE-HQ', 'status' => 1]);
        $loc2 = Location::create(['location_name' => 'Chennai Plant', 'location_code' => 'MAA-PL1', 'status' => 1]);
        $loc3 = Location::create(['location_name' => 'Bangalore Plant', 'location_code' => 'BLR-PL2', 'status' => 1]);

        // 3. Warehouses (Vendor / Storage locations mapped to Plants)
        $wh1 = Warehouse::create(['warehouse_name' => 'CBE Main Storage', 'location_id' => $loc1->id, 'status' => 1]);
        $wh2 = Warehouse::create(['warehouse_name' => 'Chennai Vendor Depot', 'location_id' => $loc2->id, 'status' => 1]);
        $wh3 = Warehouse::create(['warehouse_name' => 'Bangalore Transit WH', 'location_id' => $loc3->id, 'status' => 1]);

        // 4. Pallets
        $p1 = Pallet::create(['pallet_code' => 'PLT-1001', 'pallet_name' => 'Heavy Duty Wooden Pallet', 'status' => 1]);
        $p2 = Pallet::create(['pallet_code' => 'PLT-1002', 'pallet_name' => 'Standard Plastic Pallet', 'status' => 1]);
        $p3 = Pallet::create(['pallet_code' => 'PLT-1003', 'pallet_name' => 'Euro Pallet', 'status' => 1]);

        // 5. Products
        Product::create([
            'product_code' => 'PRD-A01',
            'product_name' => 'Industrial Adhesive Tape',
            'uom' => 'BOX',
            'pallet_id' => $p1->id,
            'pallet_name' => $p1->pallet_name,
            'pallet_code' => $p1->pallet_code,
            'status' => 1
        ]);
        
        Product::create([
            'product_code' => 'PRD-B02',
            'product_name' => 'Packing Corrugated Boxes',
            'uom' => 'BNDL',
            'pallet_id' => $p2->id,
            'pallet_name' => $p2->pallet_name,
            'pallet_code' => $p2->pallet_code,
            'status' => 1
        ]);

        // 6. Users (Mapped to Location Master)
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $superAdminRole->id,
            'location_id' => $loc1->id, // Plant Location
            'employee_code' => 'EMP-SA-001',
            'status' => 1
        ]);

        User::create([
            'name' => 'Chennai Admin',
            'email' => 'chennai.admin@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $adminRole->id,
            'location_id' => $loc2->id, // Plant Location
            'employee_code' => 'EMP-AD-002',
            'status' => 1
        ]);

        User::create([
            'name' => 'Regular Operator',
            'email' => 'operator@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $userRole->id,
            'location_id' => $loc1->id, // Plant Location
            'employee_code' => 'EMP-US-003',
            'status' => 1
        ]);

        // 7. Vendors (Mapped to Warehouse Master)
        \App\Models\Vendor::create([
            'name' => 'ABC Logistics Vendor',
            'email' => 'vendor1@logistics.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'warehouse_id' => $wh1->id, // Warehouse Location
            'employee_code' => 'VEND-001',
            'status' => 1
        ]);

        \App\Models\Vendor::create([
            'name' => 'Southern Traders Vendor',
            'email' => 'vendor2@traders.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'warehouse_id' => $wh2->id, // Warehouse Location
            'employee_code' => 'VEND-002',
            'status' => 1
        ]);
        
        \App\Models\Vendor::create([
            'name' => 'Bangalore Express Vendor',
            'email' => 'vendor3@express.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'warehouse_id' => $wh3->id, // Warehouse Location
            'employee_code' => 'VEND-003',
            'status' => 1
        ]);
        // 8. Invoices & Inventory Tracking Data
        $inv1 = \App\Models\Invoice::create([
            'invoice_no' => 'INV-2026-0001',
            'inv_from_date' => now()->subDays(5)->toDateString(),
            'inv_to_date' => now()->subDays(1)->toDateString(),
            'plant' => 'CBE-HQ',
            'pallet_id' => $p1->id,
            'product_id' => \App\Models\Product::where('product_code', 'PRD-A01')->first()->id,
            'qty' => 500,
            'customer_name' => 'Tata Motors',
            'from_location_id' => $loc1->id,
            'to_location_id' => null,
            'status' => 'IN-TRANSIT',
            'pallet_mode' => 'OUTWARD',
            'remarks' => 'Dispatched from CBE Hub to Vendor',
            'sap_sync_at' => now()
        ]);

        \App\Models\PalletMovement::create([
            'invoice_id' => $inv1->id,
            'from_status' => 'CREATED',
            'to_status' => 'IN-TRANSIT',
            'location_id' => $loc1->id,
            'user_id' => \App\Models\User::where('email', 'admin@pallet.com')->first()->id,
            'remarks' => 'Initial dispatch scan'
        ]);

        $inv2 = \App\Models\Invoice::create([
            'invoice_no' => 'INV-2026-0002',
            'inv_from_date' => now()->subDays(10)->toDateString(),
            'inv_to_date' => now()->subDays(8)->toDateString(),
            'plant' => 'MAA-PL1',
            'pallet_id' => $p2->id,
            'product_id' => \App\Models\Product::where('product_code', 'PRD-B02')->first()->id,
            'qty' => 1200,
            'customer_name' => 'Hyundai',
            'from_location_id' => $loc2->id,
            'to_location_id' => $loc3->id,
            'status' => 'DELIVERED',
            'pallet_mode' => 'INWARD',
            'remarks' => 'Received at Transit WH',
            'sap_sync_at' => now()
        ]);

        \App\Models\PalletMovement::create([
            'invoice_id' => $inv2->id,
            'from_status' => 'IN-TRANSIT',
            'to_status' => 'DELIVERED',
            'location_id' => $loc3->id,
            'user_id' => \App\Models\User::where('email', 'chennai.admin@pallet.com')->first()->id,
            'remarks' => 'Delivered and acknowledged'
        ]);
        
        $inv3 = \App\Models\Invoice::create([
            'invoice_no' => 'INV-2026-0003',
            'inv_from_date' => now()->subDays(2)->toDateString(),
            'inv_to_date' => now()->addDays(2)->toDateString(),
            'plant' => 'CBE-HQ',
            'pallet_id' => $p3->id,
            'product_id' => \App\Models\Product::where('product_code', 'PRD-A01')->first()->id,
            'qty' => 300,
            'customer_name' => 'Maruti Suzuki',
            'from_location_id' => $loc1->id,
            'to_location_id' => null,
            'status' => 'IN-TRANSIT',
            'pallet_mode' => 'OUTWARD',
            'remarks' => 'Pending receipt scan by Vendor',
            'sap_sync_at' => now()
        ]);
    }
}
