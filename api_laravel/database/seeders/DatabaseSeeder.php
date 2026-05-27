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

        // 2. Location Types
        $plantType = LocationType::create(['type_name' => 'Plant', 'status' => 1]);
        $customerType = LocationType::create(['type_name' => 'Customer', 'status' => 1]);
        $warehouseType = LocationType::create(['type_name' => 'Warehouse', 'status' => 1]);
        $vendorType = LocationType::create(['type_name' => 'Vendor', 'status' => 1]);

        // 3. Pallet Types
        $woodenType = PalletType::create(['type_name' => 'Wooden', 'status' => 1]);
        $steelType = PalletType::create(['type_name' => 'Steel', 'status' => 1]);
        $plasticType = PalletType::create(['type_name' => 'Plastic', 'status' => 1]);
        $containerType = PalletType::create(['type_name' => 'Metal Container', 'status' => 1]);

        // 4. Locations (Mapped to Location Types)
        $loc1 = Location::create([
            'location_name' => 'Coimbatore Hub', 
            'location_code' => 'CBE-HQ', 
            'location_type_id' => $plantType->id, 
            'address_city' => 'Coimbatore',
            'address_district' => 'Coimbatore',
            'address_region' => 'South',
            'status' => 1
        ]);
        
        $loc2 = Location::create([
            'location_name' => 'Chennai Plant', 
            'location_code' => 'MAA-PL1', 
            'location_type_id' => $plantType->id, 
            'address_city' => 'Chennai',
            'address_district' => 'Chennai',
            'address_region' => 'South',
            'status' => 1
        ]);
        
        $loc3 = Location::create([
            'location_name' => 'Bangalore Plant', 
            'location_code' => 'BLR-PL2', 
            'location_type_id' => $plantType->id, 
            'address_city' => 'Bangalore',
            'address_district' => 'Bangalore Urban',
            'address_region' => 'South',
            'status' => 1
        ]);

        $wh1 = Location::create([
            'location_name' => 'CBE Main Storage', 
            'location_code' => 'CBE-STOR', 
            'location_type_id' => $warehouseType->id, 
            'address_city' => 'Coimbatore',
            'address_district' => 'Coimbatore',
            'address_region' => 'South',
            'status' => 1
        ]);
        
        $wh2 = Location::create([
            'location_name' => 'Chennai Vendor Depot', 
            'location_code' => 'MAA-DEPOT', 
            'location_type_id' => $vendorType->id, 
            'address_city' => 'Chennai',
            'address_district' => 'Kanchipuram',
            'address_region' => 'South',
            'status' => 1
        ]);
        
        $wh3 = Location::create([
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
            'pallet_name' => 'Heavy Duty Wooden Pallet', 
            'location_id' => $loc1->id, 
            'pallet_type_id' => $woodenType->id,
            'status' => 1,
            'no_of_bins' => 12,
            'no_of_inserts' => 6,
            'no_of_pad' => 4,
            'no_of_top' => 2
        ]);
        
        $p2 = Pallet::create([
            'pallet_code' => 'PLT-1002', 
            'pallet_name' => 'Standard Plastic Pallet', 
            'location_id' => $loc2->id, 
            'pallet_type_id' => $plasticType->id,
            'status' => 1,
            'no_of_bins' => 8,
            'no_of_inserts' => 4,
            'no_of_pad' => 2,
            'no_of_top' => 1
        ]);
        
        $p3 = Pallet::create([
            'pallet_code' => 'PLT-1003', 
            'pallet_name' => 'Euro Pallet', 
            'location_id' => $loc3->id, 
            'pallet_type_id' => $steelType->id,
            'status' => 1,
            'no_of_bins' => 10,
            'no_of_inserts' => 5,
            'no_of_pad' => 3,
            'no_of_top' => 2
        ]);

        // Seed initial stocks (PALLET A at Plant Location = 100)
        PalletStock::create([
            'pallet_id' => $p1->id,
            'pallet_code' => $p1->pallet_code,
            'pallet_name' => $p1->pallet_name,
            'location_id' => $loc1->id,
            'vendor_id' => null,
            'curr_stock' => 100,
            'in_transit' => 0,
            'defective' => 0
        ]);

        PalletStock::create([
            'pallet_id' => $p2->id,
            'pallet_code' => $p2->pallet_code,
            'pallet_name' => $p2->pallet_name,
            'location_id' => $loc2->id,
            'vendor_id' => null,
            'curr_stock' => 150,
            'in_transit' => 0,
            'defective' => 0
        ]);

        PalletStock::create([
            'pallet_id' => $p3->id,
            'pallet_code' => $p3->pallet_code,
            'pallet_name' => $p3->pallet_name,
            'location_id' => $loc3->id,
            'vendor_id' => null,
            'curr_stock' => 200,
            'in_transit' => 0,
            'defective' => 0
        ]);

        // 6. Products
        Product::create([
            'product_code' => 'PRD-A01',
            'product_name' => 'Industrial Adhesive Tape',
            'uom' => 'BOX',
            'pallet_id' => $p1->id,
            'pallet_name' => $p1->pallet_name,
            'pallet_code' => $p1->pallet_code,
            'status' => 1,
            'product_per_pallet' => 100
        ]);
        
        Product::create([
            'product_code' => 'PRD-B02',
            'product_name' => 'Packing Corrugated Boxes',
            'uom' => 'BNDL',
            'pallet_id' => $p2->id,
            'pallet_name' => $p2->pallet_name,
            'pallet_code' => $p2->pallet_code,
            'status' => 1,
            'product_per_pallet' => 200
        ]);

        // 7. Users (Mapped to Location Master)
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $superAdminRole->id,
            'location_id' => $loc1->id,
            'employee_code' => 'EMP-SA-001',
            'status' => 1
        ]);

        User::create([
            'name' => 'Chennai Admin',
            'email' => 'chennai.admin@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $adminRole->id,
            'location_id' => $loc2->id,
            'employee_code' => 'EMP-AD-002',
            'status' => 1
        ]);

        User::create([
            'name' => 'Regular Operator',
            'email' => 'operator@pallet.com',
            'password' => Hash::make('password'),
            'role_id' => $userRole->id,
            'location_id' => $loc1->id,
            'employee_code' => 'EMP-US-003',
            'status' => 1
        ]);

        // 8. Vendors (Linked to multiple locations using pivot)
        $v1 = Vendor::create([
            'vendor_code' => 'VEND-001',
            'name' => 'ABC Logistics Vendor User',
            'contact_person' => 'John Doe',
            'mobile_no' => '9876543210',
            'email' => 'vendoruser1@logistics.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'employee_code' => 'EMP-VEND-001',
            'address' => '123 Logistics St, Coimbatore',
            'status' => 1
        ]);

        $v2 = Vendor::create([
            'vendor_code' => 'VEND-002',
            'name' => 'Southern Traders Vendor',
            'contact_person' => 'Jane Smith',
            'mobile_no' => '9876543211',
            'email' => 'vendor2@traders.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'address' => '456 Traders Rd, Chennai',
            'status' => 1
        ]);
        
        $v3 = Vendor::create([
            'vendor_code' => 'VEND-003',
            'name' => 'Bangalore Express Vendor',
            'contact_person' => 'Bob Johnson',
            'mobile_no' => '9876543212',
            'email' => 'vendor3@express.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'address' => '789 Express Ave, Bangalore',
            'status' => 1
        ]);

        // Seed users for vendors
        User::create([
            'name' => 'ABC Logistics Vendor User',
            'email' => 'vendoruser1@logistics.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'vendor_id' => $v1->id,
            'location_id' => $wh1->id, // Primary location
            'status' => 1
        ]);

        User::create([
            'name' => 'Southern Traders Vendor',
            'email' => 'vendor2@traders.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'vendor_id' => $v2->id,
            'location_id' => $wh2->id, // Primary location
            'status' => 1
        ]);

        User::create([
            'name' => 'Bangalore Express Vendor',
            'email' => 'vendor3@express.com',
            'password' => Hash::make('password'),
            'role_id' => $vendorRole->id,
            'vendor_id' => $v3->id,
            'location_id' => $wh3->id, // Primary location
            'status' => 1
        ]);

        // Seed pivot table vendor_locations mapping
        // Vendor 1 mapped to CBE Main Storage (wh1) and Chennai Vendor Depot (wh2)
        DB::table('vendor_locations')->insert([
            ['vendor_id' => $v1->id, 'location_id' => $wh1->id, 'status' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['vendor_id' => $v1->id, 'location_id' => $wh2->id, 'status' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['vendor_id' => $v2->id, 'location_id' => $wh2->id, 'status' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['vendor_id' => $v3->id, 'location_id' => $wh3->id, 'status' => 1, 'created_at' => now(), 'updated_at' => now()],
        ]);


        // 9. Invoices & Pallet Movements & Transactions
        
        // Scenario 1: Invoice imported from SAP, NOT yet dispatched.
        // It has to_location_id = null and vendor_id = null.
        // Coimbatore Hub (loc1) has 100 current stock of PLT-1001. Dispatched qty will be 20.
        $inv1 = Invoice::create([
            'invoice_no' => 'INV-2026-0001',
            'invoice_date' => now()->subDays(1)->toDateString(),
            'plant' => 'CBE-HQ',
            'pallet_id' => $p1->id,
            'product_id' => Product::where('product_code', 'PRD-A01')->first()->id,
            'qty' => 20,
            'customer_name' => 'Tata Motors Ltd',
            'from_location_id' => $loc1->id,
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
            'location_id' => $loc1->id,
            'user_id' => User::where('email', 'admin@pallet.com')->first()->id,
            'remarks' => 'Invoice synced from SAP.'
        ]);

        // Scenario 2: Invoice already dispatched from Chennai Plant (loc2) to Chennai Vendor Depot (wh2) mapping to Vendor 1 (v1).
        // It has been acknowledged as delivered with 35 good and 5 defective.
        // Chennai Plant initially had 150 stock of PLT-1002, now 110 current and 0 in_transit.
        $inv2 = Invoice::create([
            'invoice_no' => 'INV-2026-0002',
            'invoice_date' => now()->subDays(2)->toDateString(),
            'plant' => 'MAA-PL1',
            'pallet_id' => $p2->id,
            'product_id' => Product::where('product_code', 'PRD-B02')->first()->id,
            'qty' => 40,
            'customer_name' => 'TVS Motors',
            'from_location_id' => $loc2->id,
            'to_location_id' => $wh2->id,
            'vendor_id' => $v1->id,
            'status' => 'DELIVERED',
            'pallet_mode' => 'OUTWARD',
            'remarks' => 'Received at depot. 35 good, 5 damaged.',
            'sap_sync_at' => now()->subDays(2)
        ]);

        PalletMovement::create([
            'invoice_id' => $inv2->id,
            'from_status' => 'CREATED',
            'to_status' => 'IN-TRANSIT',
            'location_id' => $loc2->id,
            'user_id' => User::where('email', 'chennai.admin@pallet.com')->first()->id,
            'remarks' => 'Pallet dispatch scan at Plant.'
        ]);

        PalletMovement::create([
            'invoice_id' => $inv2->id,
            'from_status' => 'IN-TRANSIT',
            'to_status' => 'DELIVERED',
            'location_id' => $wh2->id,
            'vendor_id' => $v1->id,
            'remarks' => 'Received at depot. 35 good, 5 damaged.'
        ]);

        $p2_stock = PalletStock::where('pallet_id', $p2->id)->where('location_id', $loc2->id)->whereNull('vendor_id')->first();
        if ($p2_stock) {
            $p2_stock->update([
                'curr_stock' => 115,
                'in_transit' => 0
            ]);
        }

        // Add stocks to destination (Vendor 1 at Chennai Vendor Depot)
        PalletStock::create([
            'pallet_id' => $p2->id,
            'pallet_code' => $p2->pallet_code,
            'pallet_name' => $p2->pallet_name,
            'location_id' => $wh2->id,
            'vendor_id' => $v1->id,
            'curr_stock' => 35,
            'in_transit' => 0,
            'defective' => 0
        ]);

        \App\Models\PalletTransaction::create([
            'transaction_no' => 'TXN-20260520-0001',
            'invoice_id' => $inv2->id,
            'source_location_id' => $loc2->id,
            'destination_location_id' => $wh2->id,
            'vendor_id' => $v1->id,
            'pallet_id' => $p2->id,
            'pallet_code' => $p2->pallet_code,
            'dispatch_qty' => 40,
            'acknowledged_qty' => 35,
            'defective_qty' => 5,
            'status' => 'DELIVERED',
            'dispatch_remarks' => 'Dispatched from Chennai Plant to ABC Logistics Vendor Depot.',
            'dispatch_at' => now()->subDays(2),
            'acknowledgement_remarks' => 'Received at depot. 35 good, 5 damaged.',
            'acknowledged_at' => now()->subDays(1),
        ]);

        // Scenario 3: Completed Delivery from Bangalore Plant (loc3) to Bangalore Transit WH (wh3) mapped to Vendor 3 (v3).
        // Dispatched 50, Received 47, Defective 3.
        // Bangalore Plant (loc3) initially had 200, now has 150 current stock.
        // Bangalore Transit WH (wh3) for Vendor 3 has 47 current stock and 3 defective stock.
        $inv3 = Invoice::create([
            'invoice_no' => 'INV-2026-0003',
            'invoice_date' => now()->subDays(3)->toDateString(),
            'plant' => 'BLR-PL2',
            'pallet_id' => $p3->id,
            'product_id' => Product::where('product_code', 'PRD-A01')->first()->id,
            'qty' => 50,
            'customer_name' => 'Wipro Industrial',
            'from_location_id' => $loc3->id,
            'to_location_id' => $wh3->id,
            'vendor_id' => $v3->id,
            'status' => 'DELIVERED',
            'pallet_mode' => 'OUTWARD',
            'remarks' => 'Delivered to Bangalore Express Vendor. 3 defective pallets recorded.',
            'sap_sync_at' => now()->subDays(3)
        ]);

        PalletMovement::create([
            'invoice_id' => $inv3->id,
            'from_status' => 'CREATED',
            'to_status' => 'IN-TRANSIT',
            'location_id' => $loc3->id,
            'user_id' => User::where('email', 'admin@pallet.com')->first()->id,
            'remarks' => 'Pallet dispatch scan at Plant.'
        ]);

        PalletMovement::create([
            'invoice_id' => $inv3->id,
            'from_status' => 'IN-TRANSIT',
            'to_status' => 'DELIVERED',
            'location_id' => $wh3->id,
            'vendor_id' => $v3->id,
            'remarks' => 'Received at depot. 47 good, 3 damaged.'
        ]);

        $p3_stock = PalletStock::where('pallet_id', $p3->id)->where('location_id', $loc3->id)->whereNull('vendor_id')->first();
        if ($p3_stock) {
            $p3_stock->update([
                'curr_stock' => 153,
                'in_transit' => 0
            ]);
        }

        // Add stocks to destination (Vendor 3 at Bangalore Transit WH)
        PalletStock::create([
            'pallet_id' => $p3->id,
            'pallet_code' => $p3->pallet_code,
            'pallet_name' => $p3->pallet_name,
            'location_id' => $wh3->id,
            'vendor_id' => $v3->id,
            'curr_stock' => 47,
            'in_transit' => 0,
            'defective' => 0
        ]);

        \App\Models\PalletTransaction::create([
            'transaction_no' => 'TXN-20260519-0001',
            'invoice_id' => $inv3->id,
            'source_location_id' => $loc3->id,
            'destination_location_id' => $wh3->id,
            'vendor_id' => $v3->id,
            'pallet_id' => $p3->id,
            'pallet_code' => $p3->pallet_code,
            'dispatch_qty' => 50,
            'acknowledged_qty' => 47,
            'defective_qty' => 3,
            'status' => 'DELIVERED',
            'dispatch_remarks' => 'Dispatched from Bangalore Plant.',
            'dispatch_at' => now()->subDays(3),
            'acknowledgement_remarks' => 'Received at depot. 47 good, 3 damaged.',
            'acknowledged_at' => now()->subDays(1),
        ]);

        // Scenario 4: Vendor to Vendor Transfer (Vendor 1 to Vendor 3).
        // It has invoice_no = null, dc_no = 'DC-2026-0001', from_location = wh2, to_location = wh3.
        // Vendor 1 initially had 35 stock of PLT-1002, now has 25 current stock and 10 in_transit.
        // It is stored directly in pallet_transactions and bypasses invoices.
        $txn4 = \App\Models\PalletTransaction::create([
            'transaction_no' => 'TXN-20260525-9999',
            'invoice_id' => null,
            'dc_no' => 'DC-2026-0001',
            'dc_date' => now()->subDays(1)->toDateString(),
            'dc_type' => 'Challan',
            'source_location_id' => $wh2->id,
            'destination_location_id' => $wh3->id,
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
            'pallet_transaction_id' => $txn4->id,
            'from_status' => 'CREATED',
            'to_status' => 'IN-TRANSIT',
            'location_id' => $wh2->id,
            'vendor_id' => $v1->id,
            'remarks' => 'Dispatched by Vendor 1 under DC-2026-0001.'
        ]);

        $v1_stock = PalletStock::where('pallet_id', $p2->id)->where('location_id', $wh2->id)->where('vendor_id', $v1->id)->first();
        if ($v1_stock) {
            $v1_stock->update([
                'curr_stock' => 25,
                'in_transit' => 10
            ]);
        }
    }
}
