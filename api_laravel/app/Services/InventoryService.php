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
        $query = Invoice::with(['pallet.location', 'pallet.palletType', 'product', 'fromLocation.locationType', 'toLocation.locationType'])
            ->whereNotNull('invoice_no');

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

                if (!empty($filters['direction']) && $filters['direction'] === 'inbound') {
                    $query->where(function($q) use ($vendorId, $locationIds) {
                        $q->where('vendor_id', $vendorId)
                          ->whereIn('to_location_id', $locationIds);
                    });
                } else {
                    $query->where(function($q) use ($vendorId, $locationIds) {
                        $q->whereIn('from_location_id', $locationIds)
                          ->orWhere(function($sub) use ($vendorId, $locationIds) {
                              $sub->where('vendor_id', $vendorId)
                                  ->whereIn('to_location_id', $locationIds);
                          });
                    });
                }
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
        if (!empty($filters['invoice_no'])) {
            $query->where('invoice_no', 'like', '%' . $filters['invoice_no'] . '%');
        }
        if (!empty($filters['customer_code'])) {
            $query->where('customer_name', 'like', '%' . $filters['customer_code'] . '%');
        }
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function($q) use ($search) {
                $q->where('invoice_no', 'like', '%' . $search . '%')
                  ->orWhere('customer_name', 'like', '%' . $search . '%')
                  ->orWhereHas('pallet', function($qp) use ($search) {
                      $qp->where('pallet_code', 'like', '%' . $search . '%');
                  });
            });
        }

        // SPECIAL CASE: For Mobile inbound pending receipts, we merge pending DC transactions as well!
        if (!empty($filters['direction']) && $filters['direction'] === 'inbound' && !empty($filters['status']) && $filters['status'] === 'IN-TRANSIT') {
            $invoices = $query->orderBy('created_at', 'desc')->get();

            // Build transactions query for DC transfers
            $vendorId = null;
            if ($user) {
                if ($user instanceof \App\Models\Vendor) {
                    $vendorId = $user->id;
                } elseif ($user instanceof \App\Models\User && $user->vendor_id) {
                    $vendorId = $user->vendor_id;
                }
            }

            $txnQuery = PalletTransaction::with(['pallet.location', 'pallet.palletType', 'sourceLocation.locationType', 'destinationLocation.locationType', 'vendor'])
                ->where('status', 'IN-TRANSIT')
                ->whereNull('invoice_id');

            if ($vendorId) {
                $locationIds = DB::table('vendor_locations')
                    ->where('vendor_id', $vendorId)
                    ->where('status', 1)
                    ->pluck('location_id')
                    ->toArray();

                $txnQuery->where(function($q) use ($vendorId, $locationIds) {
                    $q->where('vendor_id', $vendorId)
                      ->whereIn('destination_location_id', $locationIds);
                });
            }

            if (!empty($filters['from_date'])) {
                $txnQuery->whereDate('dc_date', '>=', $filters['from_date']);
            }
            if (!empty($filters['to_date'])) {
                $txnQuery->whereDate('dc_date', '<=', $filters['to_date']);
            }
            if (!empty($filters['from_location_id'])) {
                $txnQuery->where('source_location_id', $filters['from_location_id']);
            }
            if (!empty($filters['to_location_id'])) {
                $txnQuery->where('destination_location_id', $filters['to_location_id']);
            }
            if (!empty($filters['pallet_code'])) {
                $txnQuery->where('pallet_code', 'like', '%' . $filters['pallet_code'] . '%');
            }

            $mappedTxns = $txnQuery->orderBy('created_at', 'desc')->get()->map(function($txn) {
                $product = Product::where('pallet_id', $txn->pallet_id)->first();
                if (!$product) {
                    $product = Product::first();
                }
                return (object)[
                    'id' => 'txn_' . $txn->id,
                    'invoice_no' => null,
                    'dc_no' => $txn->dc_no,
                    'invoice_date' => $txn->dc_date ? $txn->dc_date->toDateString() : ($txn->dispatch_at ? $txn->dispatch_at->toDateString() : null),
                    'plant' => $txn->sourceLocation ? $txn->sourceLocation->location_code : '',
                    'pallet_id' => $txn->pallet_id,
                    'pallet' => $txn->pallet,
                    'product_id' => $product ? $product->id : null,
                    'product' => $product,
                    'qty' => $txn->dispatch_qty,
                    'customer_name' => 'Vendor Transfer (' . ($txn->dc_type ?? 'Challan') . ')',
                    'from_location_id' => $txn->source_location_id,
                    'from_location' => $txn->sourceLocation,
                    'to_location_id' => $txn->destination_location_id,
                    'to_location' => $txn->destinationLocation,
                    'status' => $txn->status,
                    'pallet_mode' => 'OUTWARD',
                    'remarks' => $txn->dispatch_remarks,
                    'created_at' => $txn->created_at,
                    'updated_at' => $txn->updated_at,
                ];
            });

            $merged = $invoices->concat($mappedTxns)->sortByDesc('created_at')->values();

            $currentPage = \Illuminate\Pagination\LengthAwarePaginator::resolveCurrentPage();
            $perPage = 15;
            $currentPageItems = $merged->slice(($currentPage - 1) * $perPage, $perPage)->all();
            $paginated = new \Illuminate\Pagination\LengthAwarePaginator($currentPageItems, $merged->count(), $perPage, $currentPage, [
                'path' => \Illuminate\Pagination\LengthAwarePaginator::resolveCurrentPath(),
            ]);
            return $paginated;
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

    public function createVendorTransfer(array $data, $authUser)
    {
        return DB::transaction(function () use ($data, $authUser) {
            $fromLocationId = $data['from_location_id'];
            $dcNo = $data['dc_no'];
            $dcDate = $data['dc_date'];
            $dcType = $data['dc_type'];

            // Resolve the source vendor ID
            $sourceVendorId = null;
            if ($authUser instanceof \App\Models\Vendor) {
                $sourceVendorId = $authUser->id;
            } elseif ($authUser instanceof \App\Models\User && $authUser->vendor_id) {
                $sourceVendorId = $authUser->vendor_id;
            }

            if (!$sourceVendorId) {
                throw new \Exception("Authenticated user is not associated with any vendor.");
            }

            $createdTransfers = [];

            foreach ($data['entries'] as $entry) {
                $palletId = $entry['pallet_id'];
                $qty = $entry['qty'];
                $toLocationId = $entry['to_location_id'] ?? $data['to_location_id'];

                if (!$toLocationId) {
                    throw new \Exception("Destination location is required.");
                }

                // Dynamically find a location for this vendor that has the stock
                $stockQuery = PalletStock::where('pallet_id', $palletId)
                    ->where('vendor_id', $sourceVendorId);

                if (!empty($fromLocationId)) {
                    $stockQuery->where('location_id', $fromLocationId);
                }

                $sourceStock = $stockQuery->where('curr_stock', '>=', $qty)->first();

                if (!$sourceStock) {
                    $anyStockQuery = PalletStock::where('pallet_id', $palletId)
                        ->where('vendor_id', $sourceVendorId);
                    if (!empty($fromLocationId)) {
                        $anyStockQuery->where('location_id', $fromLocationId);
                    }
                    $anyStock = $anyStockQuery->first();
                    $pallet = Pallet::find($palletId);
                    $palletCode = $pallet ? $pallet->pallet_code : 'Unknown';
                    throw new \Exception("Insufficient stock for pallet {$palletCode} (Available: " . ($anyStock ? $anyStock->curr_stock : 0) . ").");
                }

                $resolvedFromLocationId = $sourceStock->location_id;
                $fromLocation = Location::findOrFail($resolvedFromLocationId);
                $vendorLoc = DB::table('vendor_locations')
                    ->where('location_id', $toLocationId)
                    ->where('status', 1)
                    ->first();

                if (!$vendorLoc) {
                    throw new \Exception("Selected destination location is not mapped to any active vendor. Please map a vendor to this location in Vendor Master first.");
                }

                $destVendorId = $vendorLoc->vendor_id;

                // Decrement source stock and increment in_transit
                $sourceStock->decrement('curr_stock', $qty);
                $sourceStock->increment('in_transit', $qty);

                // Resolve product associated with the pallet (via pallet_id)
                $product = Product::where('pallet_id', $palletId)->first();
                if (!$product) {
                    $product = Product::first();
                    if (!$product) {
                        $product = Product::create([
                            'product_code' => 'PRD-DEFAULT',
                            'product_name' => 'Default Product',
                            'uom' => 'EA',
                            'status' => 1
                        ]);
                    }
                }

                // Auto-generate Transaction ID
                $dateStr = date('Ymd');
                $dailyCount = DB::table('pallet_transactions')
                    ->whereDate('created_at', date('Y-m-d'))
                    ->count();
                $txnNo = 'TXN-' . $dateStr . '-' . str_pad($dailyCount + 1, 4, '0', STR_PAD_LEFT);

                // Create PalletTransaction directly without Invoice
                $pallet = Pallet::findOrFail($palletId);
                $transaction = PalletTransaction::create([
                    'transaction_no' => $txnNo,
                    'invoice_id' => null,
                    'dc_no' => $dcNo,
                    'dc_date' => $dcDate,
                    'dc_type' => $dcType,
                    'source_location_id' => $fromLocationId,
                    'destination_location_id' => $toLocationId,
                    'vendor_id' => $destVendorId,
                    'pallet_id' => $palletId,
                    'pallet_code' => $pallet->pallet_code,
                    'dispatch_qty' => $qty,
                    'status' => 'IN-TRANSIT',
                    'dispatch_remarks' => "Vendor to Vendor transfer (DC Type: {$dcType})",
                    'dispatch_at' => now(),
                ]);

                // Create PalletMovement log linked to transaction
                PalletMovement::create([
                    'invoice_id' => null,
                    'pallet_transaction_id' => $transaction->id,
                    'from_status' => 'CREATED',
                    'to_status' => 'IN-TRANSIT',
                    'location_id' => $fromLocationId,
                    'user_id' => $authUser instanceof \App\Models\User ? $authUser->id : null,
                    'vendor_id' => $sourceVendorId,
                    'remarks' => "Dispatched under DC {$dcNo} (Type: {$dcType})"
                ]);

                $createdTransfers[] = $transaction;
            }

            return $createdTransfers;
        });
    }

    public function updateTransactionStatus($transactionId, $data, $authUser)
    {
        return DB::transaction(function () use ($transactionId, $data, $authUser) {
            $transaction = PalletTransaction::findOrFail($transactionId);
            $oldStatus = $transaction->status;

            if ($oldStatus === 'DELIVERED') {
                throw new \Exception("Delivered transactions cannot be modified.");
            }

            $newStatus = $data['status'] ?? $transaction->status;

            if ($newStatus === 'DELIVERED') {
                $receivedQty = isset($data['received_qty']) ? intval($data['received_qty']) : $transaction->dispatch_qty;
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
                $sourceVendorLoc = DB::table('vendor_locations')
                    ->where('location_id', $transaction->source_location_id)
                    ->where('status', 1)
                    ->first();
                $sourceVendorId = $sourceVendorLoc ? $sourceVendorLoc->vendor_id : null;

                $sourceStock = PalletStock::where('pallet_id', $transaction->pallet_id)
                    ->where('location_id', $transaction->source_location_id)
                    ->where('vendor_id', $sourceVendorId)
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

                // Create movement log
                PalletMovement::create([
                    'invoice_id' => null,
                    'pallet_transaction_id' => $transaction->id,
                    'from_status' => $oldStatus,
                    'to_status' => 'DELIVERED',
                    'location_id' => $transaction->destination_location_id,
                    'user_id' => $authUser instanceof \App\Models\User ? $authUser->id : null,
                    'vendor_id' => $authUser instanceof \App\Models\Vendor ? $authUser->id : ($authUser instanceof \App\Models\User ? $authUser->vendor_id : null),
                    'remarks' => $data['remarks'] ?? 'Status updated',
                ]);
            }

            return $transaction;
        });
    }
}
