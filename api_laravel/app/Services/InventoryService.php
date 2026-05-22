<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\PalletMovement;
use App\Models\Pallet;
use App\Models\Product;
use App\Models\Location;
use App\Models\PalletTransaction;
use App\Models\PalletStock;
use App\Services\SAP\MockSAPService;
use Illuminate\Support\Facades\DB;

class InventoryService
{
    protected $sapService;

    public function __construct(MockSAPService $sapService)
    {
        $this->sapService = $sapService;
    }

    public function syncInvoicesFromSAP()
    {
        $sapInvoices = $this->sapService->fetchInvoices();
        
        foreach ($sapInvoices as $data) {
            $pallet = Pallet::firstOrCreate(
                ['pallet_code' => $data['pallet_code']],
                ['pallet_name' => 'Auto-generated Pallet']
            );

            $product = Product::firstOrCreate(
                ['product_code' => $data['product_code']],
                ['product_name' => 'Auto-generated Product', 'uom' => $data['uom']]
            );

            $fromLoc = Location::firstOrCreate(['location_code' => $data['from_location']], ['location_name' => $data['from_location']]);
            $toLoc = Location::firstOrCreate(['location_code' => $data['to_location']], ['location_name' => $data['to_location']]);

            Invoice::updateOrCreate(
                ['invoice_no' => $data['invoice_no']],
                [
                    'invoice_date' => $data['invoice_date'],
                    'plant' => $data['plant'],
                    'pallet_id' => $pallet->id,
                    'product_id' => $product->id,
                    'qty' => $data['qty'],
                    'customer_name' => $data['customer_name'],
                    'from_location_id' => $fromLoc->id,
                    'to_location_id' => $toLoc->id,
                    'status' => $data['status'],
                    'pallet_mode' => $data['pallet_mode'],
                    'remarks' => $data['remarks'],
                    'sap_sync_at' => now()
                ]
            );
        }

        return true;
    }

    public function getInvoiceList($filters = [], $user = null)
    {
        $query = Invoice::with(['pallet.location', 'pallet.palletType', 'product', 'fromLocation.locationType', 'toLocation.locationType']);

        // Vendor user restriction
        if ($user) {
            $vendorId = null;
            if ($user instanceof \App\Models\Vendor) {
                $vendorId = $user->id;
            } elseif ($user instanceof \App\Models\User && $user->vendor_id) {
                $vendorId = $user->vendor_id;
            }

            if ($vendorId) {
                $locationIds = DB::table('vendor_locations')
                    ->where('vendor_id', $vendorId)
                    ->where('status', 1)
                    ->pluck('location_id')
                    ->toArray();

                $query->where(function($q) use ($vendorId, $locationIds) {
                    $q->where('vendor_id', $vendorId)
                      ->whereIn('to_location_id', $locationIds);
                });
            }
        }

        // Apply filters
        if (!empty($filters['from_date'])) {
            $query->where('invoice_date', '>=', $filters['from_date']);
        }
        if (!empty($filters['to_date'])) {
            $query->where('invoice_date', '<=', $filters['to_date']);
        }
        if (!empty($filters['from_location_id'])) {
            $query->where('from_location_id', $filters['from_location_id']);
        }
        if (!empty($filters['to_location_id'])) {
            $query->where('to_location_id', $filters['to_location_id']);
        }
        if (!empty($filters['pallet_code'])) {
            $query->whereHas('pallet', function($q) use ($filters) {
                $q->where('pallet_code', 'like', '%' . $filters['pallet_code'] . '%');
            });
        }
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->orderBy('created_at', 'desc')->paginate(15);
    }

    public function updatePalletStatus($invoiceId, $data, $authUser)
    {
        return DB::transaction(function () use ($invoiceId, $data, $authUser) {
            $invoice = Invoice::findOrFail($invoiceId);
            $oldStatus = $invoice->status;

            if ($oldStatus === 'DELIVERED') {
                throw new \Exception("Delivered invoices cannot be modified.");
            }

            $newStatus = $data['status'] ?? $invoice->status;

            if ($newStatus === 'IN-TRANSIT') {
                $toLocationId = $data['to_location_id'] ?? $invoice->to_location_id;

                if (!$toLocationId) {
                    throw new \Exception("Destination location is required for dispatch.");
                }

                // Automatically resolve the active vendor mapped to the destination location
                $vendorLoc = DB::table('vendor_locations')
                    ->where('location_id', $toLocationId)
                    ->where('status', 1)
                    ->first();

                if (!$vendorLoc) {
                    throw new \Exception("Selected destination location is not mapped to any active vendor. Please map a vendor to this location in Vendor Master first.");
                }

                $vendorId = $vendorLoc->vendor_id;

                // Check and update Source Stock
                $sourceStock = PalletStock::where('pallet_id', $invoice->pallet_id)
                    ->where('location_id', $invoice->from_location_id)
                    ->whereNull('vendor_id')
                    ->first();

                if (!$sourceStock || $sourceStock->curr_stock < $invoice->qty) {
                    throw new \Exception("Insufficient pallet stock at source location (Available: " . ($sourceStock ? $sourceStock->curr_stock : 0) . ").");
                }

                $sourceStock->decrement('curr_stock', $invoice->qty);
                $sourceStock->increment('in_transit', $invoice->qty);

                // Auto-generate Transaction ID: TXN-YYYYMMDD-XXXX
                $dateStr = date('Ymd');
                $dailyCount = DB::table('pallet_transactions')
                    ->whereDate('created_at', date('Y-m-d'))
                    ->count();
                $txnNo = 'TXN-' . $dateStr . '-' . str_pad($dailyCount + 1, 4, '0', STR_PAD_LEFT);

                // Create PalletTransaction
                $pallet = Pallet::findOrFail($invoice->pallet_id);
                PalletTransaction::create([
                    'transaction_no' => $txnNo,
                    'invoice_id' => $invoice->id,
                    'source_location_id' => $invoice->from_location_id,
                    'destination_location_id' => $toLocationId,
                    'vendor_id' => $vendorId,
                    'pallet_id' => $invoice->pallet_id,
                    'pallet_code' => $pallet->pallet_code,
                    'dispatch_qty' => $invoice->qty,
                    'status' => 'IN-TRANSIT',
                    'dispatch_remarks' => $data['remarks'] ?? $invoice->remarks,
                    'dispatch_at' => now(),
                ]);

                // Update Invoice
                $invoice->update([
                    'to_location_id' => $toLocationId,
                    'vendor_id' => $vendorId,
                    'status' => 'IN-TRANSIT',
                    'remarks' => $data['remarks'] ?? $invoice->remarks,
                ]);

            } elseif ($newStatus === 'DELIVERED') {
                // Fetch active IN-TRANSIT transaction
                $transaction = PalletTransaction::where('invoice_id', $invoice->id)
                    ->where('status', 'IN-TRANSIT')
                    ->first();

                if (!$transaction) {
                    throw new \Exception("Active dispatch transaction not found for this invoice.");
                }

                $receivedQty = isset($data['received_qty']) ? intval($data['received_qty']) : $invoice->qty;
                if ($receivedQty < 0 || $receivedQty > $transaction->dispatch_qty) {
                    throw new \Exception("Received quantity must be between 0 and dispatched quantity (" . $transaction->dispatch_qty . ").");
                }

                $defectiveQty = $transaction->dispatch_qty - $receivedQty;

                // Update Transaction
                $transaction->update([
                    'acknowledged_qty' => $receivedQty,
                    'defective_qty' => $defectiveQty,
                    'status' => 'DELIVERED',
                    'acknowledgement_remarks' => $data['remarks'] ?? null,
                    'acknowledged_at' => now(),
                ]);

                // Update Stocks
                // 1. Source Location: reduce in-transit and restore unacknowledged quantity
                $sourceStock = PalletStock::where('pallet_id', $transaction->pallet_id)
                    ->where('location_id', $transaction->source_location_id)
                    ->whereNull('vendor_id')
                    ->first();

                if ($sourceStock) {
                    $sourceStock->decrement('in_transit', $transaction->dispatch_qty);
                    $unacknowledgedQty = $transaction->dispatch_qty - $receivedQty;
                    if ($unacknowledgedQty > 0) {
                        $sourceStock->increment('curr_stock', $unacknowledgedQty);
                    }
                }

                // 2. Destination Location: increase current stock
                $pallet = Pallet::findOrFail($transaction->pallet_id);
                $destStock = PalletStock::firstOrNew([
                    'pallet_id' => $transaction->pallet_id,
                    'location_id' => $transaction->destination_location_id,
                    'vendor_id' => $transaction->vendor_id
                ]);

                if (!$destStock->exists) {
                    $destStock->pallet_code = $pallet->pallet_code;
                    $destStock->pallet_name = $pallet->pallet_name;
                }

                $destStock->curr_stock += $receivedQty;
                $destStock->save();

                // Update Invoice
                $invoice->update([
                    'status' => 'DELIVERED',
                    'remarks' => $data['remarks'] ?? $invoice->remarks,
                ]);
            }

            // Create movement log
            PalletMovement::create([
                'invoice_id' => $invoice->id,
                'from_status' => $oldStatus,
                'to_status' => $invoice->status,
                'location_id' => $invoice->to_location_id ?? $invoice->from_location_id,
                'user_id' => $authUser instanceof \App\Models\User ? $authUser->id : null,
                'vendor_id' => $authUser instanceof \App\Models\Vendor ? $authUser->id : ($authUser instanceof \App\Models\User ? $authUser->vendor_id : null),
                'remarks' => $data['remarks'] ?? 'Status updated',
            ]);

            return $invoice;
        });
    }
}
