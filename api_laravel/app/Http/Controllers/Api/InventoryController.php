<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\InventoryService;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    protected $inventoryService;

    public function __construct(InventoryService $inventoryService)
    {
        $this->inventoryService = $inventoryService;
    }

    public function index(Request $request)
    {
        $filters = $request->only(['from_date', 'to_date', 'customer_code', 'from_location_id', 'to_location_id', 'pallet_code', 'status', 'invoice_no', 'dc_no', 'search', 'direction']);
        $invoices = $this->inventoryService->getInvoiceList($filters, $request->user());
        
        return response()->json([
            'success' => true,
            'data' => $invoices
        ]);
    }

    public function sync()
    {
        $this->inventoryService->syncInvoicesFromSAP();
        
        return response()->json([
            'success' => true,
            'message' => 'Inventory synced from SAP successfully'
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string',
            'to_location_id' => 'nullable|exists:locations,id',
        ]);

        if (str_starts_with($id, 'txn_')) {
            $transactionId = (int) substr($id, 4);
            $transaction = $this->inventoryService->updateTransactionStatus($transactionId, $request->all(), $request->user());
            return response()->json([
                'success' => true,
                'message' => 'Pallet transaction status updated successfully',
                'data' => $transaction
            ]);
        }

        $invoice = $this->inventoryService->updatePalletStatus($id, $request->all(), $request->user());

        return response()->json([
            'success' => true,
            'message' => 'Pallet status updated successfully',
            'data' => $invoice
        ]);
    }

    public function history($id)
    {
        $invoice = \App\Models\Invoice::with(['movements.user', 'movements.location'])->findOrFail($id);
        
        return response()->json([
            'success' => true,
            'data' => $invoice->movements
        ]);
    }

    public function initiateTransfer(Request $request)
    {
        $request->validate([
            'dc_no' => 'required|string|unique:pallet_transactions,dc_no',
            'dc_date' => 'required|date',
            'dc_type' => 'required|string',
            'from_location_id' => 'nullable|exists:locations,id',
            'to_location_id' => 'required|exists:locations,id',
            'entries' => 'required|array|min:1',
            'entries.*.pallet_id' => 'required|exists:pallets,id',
            'entries.*.qty' => 'required|integer|min:1',
            'entries.*.to_location_id' => 'nullable|exists:locations,id',
        ]);

        try {
            $transfers = $this->inventoryService->createVendorTransfer($request->all(), $request->user());
            
            return response()->json([
                'success' => true,
                'message' => 'Vendor transfer initiated successfully',
                'data' => $transfers
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }
}
