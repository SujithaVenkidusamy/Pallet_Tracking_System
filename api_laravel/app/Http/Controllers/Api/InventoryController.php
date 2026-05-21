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
        $filters = $request->only(['from_date', 'to_date', 'customer_code', 'from_location_id', 'to_location_id', 'pallet_code', 'status']);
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
}
