<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\PalletMovement;
use App\Models\Pallet;
use App\Models\Product;
use App\Models\Location;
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

            $fromLoc = Location::firstOrCreate(['location_code' => $data['from_location']], ['plant_location' => $data['from_location']]);
            $toLoc = Location::firstOrCreate(['location_code' => $data['to_location']], ['plant_location' => $data['to_location']]);

            Invoice::updateOrCreate(
                ['invoice_no' => $data['invoice_no']],
                [
                    'inv_from_date' => $data['inv_from_date'],
                    'inv_to_date' => $data['inv_to_date'],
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

    public function getInvoiceList($filters = [])
    {
        $query = Invoice::with(['pallet', 'product', 'fromLocation', 'toLocation']);

        if (!empty($filters['from_date']) && !empty($filters['to_date'])) {
            $query->where('inv_from_date', '>=', $filters['from_date'])
                  ->where('inv_to_date', '<=', $filters['to_date']);
        } elseif (!empty($filters['from_date'])) {
            $query->where('inv_from_date', $filters['from_date']);
        } elseif (!empty($filters['to_date'])) {
            $query->where('inv_to_date', $filters['to_date']);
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

        return $query->paginate(15);
    }

    public function updatePalletStatus($invoiceId, $data, $authUser)
    {
        return DB::transaction(function () use ($invoiceId, $data, $authUser) {
            $invoice = Invoice::findOrFail($invoiceId);
            $oldStatus = $invoice->status;

            $invoice->update([
                'to_location_id' => $data['to_location_id'] ?? $invoice->to_location_id,
                'status' => $data['status'] ?? $invoice->status,
                'pallet_mode' => $data['pallet_mode'] ?? $invoice->pallet_mode,
                'remarks' => $data['remarks'] ?? $invoice->remarks,
            ]);

            PalletMovement::create([
                'invoice_id' => $invoice->id,
                'from_status' => $oldStatus,
                'to_status' => $invoice->status,
                'location_id' => $invoice->to_location_id ?? $invoice->from_location_id,
                'user_id' => $authUser instanceof \App\Models\User ? $authUser->id : null,
                'vendor_id' => $authUser instanceof \App\Models\Vendor ? $authUser->id : null,
                'remarks' => $data['remarks'] ?? 'Status updated',
            ]);

            return $invoice;
        });
    }
}
