<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Pallet;
use App\Models\PalletStock;
use App\Models\PalletTransaction;
use App\Models\Location;
use App\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
use Illuminate\Support\Facades\DB;

class DcTransferTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_can_initiate_dc_transfer_and_verify_no_invoice_stored(): void
    {
        // 1. Get Vendor 1 User and authenticate
        $vendorUser1 = User::where('email', 'vendoruser1@logistics.com')->first();
        Sanctum::actingAs($vendorUser1);

        // Get target location (Chennai Vendor Depot mapped to Vendor 1/2)
        $destLocation = Location::where('location_code', 'MAA-DEPOT')->first();
        $pallet = Pallet::first();

        // Check initial stock for Vendor 1 at Coimbatore location (wh1)
        $wh1 = Location::where('location_code', 'CBE-STOR')->first();
        $initialStock = PalletStock::where('pallet_id', $pallet->id)
            ->where('location_id', $wh1->id)
            ->where('vendor_id', $vendorUser1->vendor_id)
            ->first();

        if (!$initialStock) {
            // Seed some stock for testing if not present
            $initialStock = PalletStock::create([
                'pallet_id' => $pallet->id,
                'pallet_code' => $pallet->pallet_code,
                'pallet_name' => $pallet->pallet_name,
                'location_id' => $wh1->id,
                'vendor_id' => $vendorUser1->vendor_id,
                'curr_stock' => 50,
                'in_transit' => 0,
                'defective' => 0
            ]);
        } else {
            $initialStock->update(['curr_stock' => 50, 'in_transit' => 0]);
        }

        // 2. Initiate Transfer
        $dcNo = 'DC-TEST-9999';
        $response = $this->postJson('/api/inventory/transfer', [
            'dc_no' => $dcNo,
            'dc_date' => now()->toDateString(),
            'dc_type' => 'Challan',
            'from_location_id' => $wh1->id,
            'to_location_id' => $destLocation->id,
            'entries' => [
                [
                    'pallet_id' => $pallet->id,
                    'qty' => 10,
                ]
            ]
        ]);

        $response->assertStatus(200);

        // 3. Assert NO invoice was created with this dc_no
        $invoiceExists = Invoice::where('dc_no', $dcNo)->exists();
        $this->assertFalse($invoiceExists, "Invoice should not be created for DC transfers.");

        // 4. Assert PalletTransaction WAS created
        $transaction = PalletTransaction::where('dc_no', $dcNo)->first();
        $this->assertNotNull($transaction);
        $this->assertNull($transaction->invoice_id);
        $this->assertEquals(10, $transaction->dispatch_qty);
        $this->assertEquals('IN-TRANSIT', $transaction->status);

        // 5. Assert stock was updated (curr_stock decremented, in_transit incremented)
        $updatedStock = PalletStock::where('pallet_id', $pallet->id)
            ->where('location_id', $wh1->id)
            ->where('vendor_id', $vendorUser1->vendor_id)
            ->first();

        $this->assertEquals(40, $updatedStock->curr_stock);
        $this->assertEquals(10, $updatedStock->in_transit);

        // 6. Log in as destination vendor user (Vendor 1 mapped to MAA-DEPOT) and verify inbound receipt list
        $vendorUser1 = User::where('email', 'vendoruser1@logistics.com')->first();
        Sanctum::actingAs($vendorUser1);

        $listResponse = $this->getJson('/api/inventory?status=IN-TRANSIT&direction=inbound');
        $listResponse->assertStatus(200);
        
        $data = $listResponse->json('data.data');
        $foundTxn = collect($data)->firstWhere('id', 'txn_' . $transaction->id);
        $this->assertNotNull($foundTxn);
        $this->assertEquals('DC-TEST-9999', $foundTxn['dc_no']);

        // 7. Acknowledge Receipt
        $ackResponse = $this->putJson("/api/inventory/txn_{$transaction->id}", [
            'status' => 'DELIVERED',
            'received_qty' => 8, // 8 received, 2 defective
            'remarks' => '8 ok, 2 defective'
        ]);

        $ackResponse->assertStatus(200);

        // Verify transaction is updated
        $transaction->refresh();
        $this->assertEquals('DELIVERED', $transaction->status);
        $this->assertEquals(8, $transaction->acknowledged_qty);
        $this->assertEquals(2, $transaction->defective_qty);

        // Verify source stock: in_transit is cleared, defective/unacknowledged goes back to source?
        // Wait, in our logic, decrement in_transit by 10, increment curr_stock by 2 (unacknowledged)
        $finalSourceStock = PalletStock::where('pallet_id', $pallet->id)
            ->where('location_id', $wh1->id)
            ->where('vendor_id', $vendorUser1->vendor_id)
            ->first();

        $this->assertEquals(42, $finalSourceStock->curr_stock); // 40 + 2
        $this->assertEquals(0, $finalSourceStock->in_transit); // 10 - 10

        // Verify destination stock (Vendor 1 at MAA-DEPOT): curr_stock increased by 8
        $destStock = PalletStock::where('pallet_id', $pallet->id)
            ->where('location_id', $destLocation->id)
            ->where('vendor_id', $vendorUser1->vendor_id)
            ->first();

        $this->assertNotNull($destStock);
        $this->assertEquals(8, $destStock->curr_stock);
    }
}
