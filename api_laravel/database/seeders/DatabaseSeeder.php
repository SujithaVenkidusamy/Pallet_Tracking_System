<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\Location;
use App\Models\LocationType;
use App\Models\Pallet;
use App\Models\PalletType;
use App\Models\PalletStock;
use App\Models\Product;
use App\Models\Vendor;
use App\Models\Invoice;
use App\Models\PalletMovement;
use App\Models\PalletTransaction;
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
        Vendor::truncate();
        Product::truncate();
        Location::truncate();
        LocationType::truncate();
        Role::truncate();
        Pallet::truncate();
        PalletType::truncate();
        PalletStock::truncate();
        Invoice::truncate();
        PalletMovement::truncate();
        DB::table('pallet_transactions')->truncate();
        DB::table('vendor_locations')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 1. Roles
        $superAdminRole = Role::create(['role_name' => 'Super Admin', 'role_code' => 'SUPER_ADMIN', 'status' => 1]);
        $adminRole = Role::create(['role_name' => 'Admin', 'role_code' => 'ADMIN', 'status' => 1]);
        $userRole = Role::create(['role_name' => 'User', 'role_code' => 'USER', 'status' => 1]);
        $vendorRole = Role::create(['role_name' => 'Vendor', 'role_code' => 'VENDOR', 'status' => 1]);

        // 2. Location Types
        $plantType = LocationType::create(['type_name' => 'Plant', 'status' => 1]);
        $warehouseType = LocationType::create(['type_name' => 'Warehouse', 'status' => 1]);
        $vendorType = LocationType::create(['type_name' => 'Vendor', 'status' => 1]);

        // 3. Pallet Types
        $woodenType = PalletType::create(['type_name' => 'Wooden', 'status' => 1]);
        $plasticType = PalletType::create(['type_name' => 'Plastic', 'status' => 1]);

        // 4. Locations
        $cbePlant = Location::create([
            'location_name' => 'Coimbatore Plant', 
            'location_code' => 'CBE-PLANT', 
            'location_type_id' => $plantType->id, 
            'address_city' => 'Coimbatore',
            'address_district' => 'Coimbatore',
            'address_region' => 'South',
            'status' => 1
        ]);
        
        $maaDepot = Location::create([
            'location_name' => 'Chennai Vendor Depot', 
            'location_code' => 'MAA-DEPOT', 
            'location_type_id' => $vendorType->id, 
            'address_city' => 'Chennai',
            'address_district' => 'Kanchipuram',
            'address_region' => 'South',
            'status' => 1
        ]);
        
        $blrWarehouse = Location::create([
            'location_name' => 'Bangalore Transit WH', 
            'location_code' => 'BLR-TRANS', 
            'location_type_id' => $warehouseType->id, 
            'address_city' => 'Bangalore',
            'address_district' => 'Bangalore Rural',
            'address_region' => 'South',
            'status' => 1
        ]);

        // 5. Pallets
        $p1 = Pallet::create([
            'pallet_code' => 'PLT-1001', 
            'pallet_name' => 'Standard Wooden Pallet', 
            'location_id' => $cbePlant->id, 
            'pallet_type_id' => $woodenType->id,
            'status' => 1,
            'no_of_bins' => 10,
            'no_of_inserts' => 5,
            'no_of_pad' => 3,
            'no_of_top' => 1
        ]);
        
        $p2 = Pallet::create([
            'pallet_code' => 'PLT-1002', 
            'pallet_name' => 'Heavy Duty Plastic Pallet', 
            'location_id' => $maaDepot->id, 
            'pallet_type_id' => $plasticType->id,
            'status' => 1,
            'no_of_bins' => 12,
            'no_of_inserts' => 6,
            'no_of_pad' => 4,
            'no_of_top' => 2
        ]);

        // 6. Products
        $prd1 = Product::create([
            'product_code' => 'PRD-A01',
            'product_name' => 'Industrial Adhesive Tape',
            'uom' => 'BOX',
            'pallet_id' => $p1->id,
            'pallet_name' => $p1->pallet_name,
            'pallet_code' => $p1->pallet_code,
            'status' => 1,
            'product_per_pallet' => 100
        ]);
        
        $prd2 = Product::create([
            'product_code' => 'PRD-B02',
            'product_name' => 'Packing Corrugated Boxes',
            'uom' => 'BNDL',
            'pallet_id' => $p2->id,
            'pallet_name' => $p2->pallet_name,
            'pallet_code' => $p2->pallet_code,
            'status' => 1,
            'product_per_pallet' => 200
        ]);

        // 7. Vendors
        $v1 = Vendor::create([
            'vendor_code' => 'VEND-001',
            'name' => 'ABC Logistics',
            'contact_person' => 'John Doe',
            'mobile_no' => '9876543210',
            'email' => 'vendoruser1@logistics.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'address' => 'Chennai Highway, Kanchipuram',
            'status' => 1
        ]);
        
        $v3 = Vendor::create([
            'vendor_code' => 'VEND-003',
            'name' => 'Bangalore Express Logistics',
            'contact_person' => 'Bob Johnson',
            'mobile_no' => '9876543212',
            'email' => 'vendor3@express.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'address' => 'Electronic City, Bangalore',
            'status' => 1
        ]);

        // 8. Users
        // Admin
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $superAdminRole->id,
            'location_id' => $cbePlant->id,
            'employee_code' => 'EMP-SA-001',
            'status' => 1
        ]);

        // Vendor 1 User
        User::create([
            'name' => 'ABC Logistics operator',
            'email' => 'vendoruser1@logistics.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'vendor_id' => $v1->id,
            'location_id' => $maaDepot->id,
            'status' => 1
        ]);

        // Vendor 3 User
        User::create([
            'name' => 'Bangalore Express operator',
            'email' => 'vendor3@express.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'vendor_id' => $v3->id,
            'location_id' => $blrWarehouse->id,
            'status' => 1
        ]);

        // 9. Vendor Location mappings (pivot)
        DB::table('vendor_locations')->insert([
            ['vendor_id' => $v1->id, 'location_id' => $maaDepot->id, 'status' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['vendor_id' => $v3->id, 'location_id' => $blrWarehouse->id, 'status' => 1, 'created_at' => now(), 'updated_at' => now()],
        ]);

        // 10. Initial Stocks
        // Coimbatore Plant (CBE-PLANT) has 100 Wooden Pallets PLT-1001 in stock
        PalletStock::create([
            'pallet_id' => $p1->id,
            'pallet_code' => $p1->pallet_code,
            'pallet_name' => $p1->pallet_name,
            'location_id' => $cbePlant->id,
            'vendor_id' => null,
            'curr_stock' => 100,
            'in_transit' => 0,
            'defective' => 0
        ]);

        // Chennai Vendor Depot (MAA-DEPOT) has 50 Plastic Pallets PLT-1002 in stock for Vendor 1
        PalletStock::create([
            'pallet_id' => $p2->id,
            'pallet_code' => $p2->pallet_code,
            'pallet_name' => $p2->pallet_name,
            'location_id' => $maaDepot->id,
            'vendor_id' => $v1->id,
            'curr_stock' => 50,
            'in_transit' => 0,
            'defective' => 0
        ]);

        // 11. Scenarios
        
        // Scenario 1: Invoice imported from SAP, NOT yet dispatched.
        // Coimbatore Plant has PLT-1001. We can dispatch 20 pallets under INV-2026-0001.
        $inv1 = Invoice::create([
            'invoice_no' => 'INV-2026-0001',
            'invoice_date' => now()->subDays(1)->toDateString(),
            'plant' => 'CBE-PLANT',
            'pallet_id' => $p1->id,
            'product_id' => $prd1->id,
            'qty' => 20,
            'customer_name' => 'Tata Motors Coimbatore',
            'from_location_id' => $cbePlant->id,
            'to_location_id' => null,
            'status' => 'IN-TRANSIT',
            'pallet_mode' => 'OUTWARD',
            'remarks' => 'Imported from SAP. Ready to dispatch.',
            'sap_sync_at' => now()->subDays(1)
        ]);

        PalletMovement::create([
            'invoice_id' => $inv1->id,
            'from_status' => 'CREATED',
            'to_status' => 'CREATED',
            'location_id' => $cbePlant->id,
            'user_id' => User::where('email', 'admin@pallet.com')->first()->id,
            'remarks' => 'Invoice synced from SAP.'
        ]);

        // Scenario 2: Active Vendor-to-Vendor DC Transfer (Vendor 1 to Vendor 3).
        // It has dc_no = 'DC-2026-0001', from Chennai Depot (maaDepot) to Bangalore Transit (blrWarehouse).
        // Vendor 1 initially had 50 standard plastic pallets, now they dispatched 10, so they have 40 current and 10 in_transit.
        $txn2 = PalletTransaction::create([
            'transaction_no' => 'TXN-20260527-0001',
            'invoice_id' => null,
            'dc_no' => 'DC-2026-0001',
            'dc_date' => now()->subDays(1)->toDateString(),
            'dc_type' => 'Challan',
            'source_location_id' => $maaDepot->id,
            'destination_location_id' => $blrWarehouse->id,
            'vendor_id' => $v3->id,
            'pallet_id' => $p2->id,
            'pallet_code' => $p2->pallet_code,
            'dispatch_qty' => 10,
            'status' => 'IN-TRANSIT',
            'dispatch_remarks' => 'Vendor to Vendor transfer from ABC Logistics to Bangalore Express.',
            'dispatch_at' => now()->subDays(1),
        ]);

        PalletMovement::create([
            'invoice_id' => null,
            'pallet_transaction_id' => $txn2->id,
            'from_status' => 'CREATED',
            'to_status' => 'IN-TRANSIT',
            'location_id' => $maaDepot->id,
            'vendor_id' => $v1->id,
            'remarks' => 'Dispatched by Vendor 1 under DC-2026-0001.'
        ]);

        // Update Vendor 1 stock to reflect the active in-transit dispatch of 10
        $v1_stock = PalletStock::where('pallet_id', $p2->id)->where('location_id', $maaDepot->id)->where('vendor_id', $v1->id)->first();
        if ($v1_stock) {
            $v1_stock->update([
                'curr_stock' => 40,
                'in_transit' => 10
            ]);
        }
    }
}
