<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PalletStock;
use App\Models\PalletTransaction;
use Illuminate\Http\Request;

class PalletStockController extends Controller
{
    public function stockReport(Request $request)
    {
        $query = PalletStock::with(['pallet.palletType', 'location.locationType', 'vendor']);

        if ($request->filled('location_id')) {
            $query->where('location_id', $request->location_id);
        }

        if ($request->filled('vendor_id')) {
            $query->where('vendor_id', $request->vendor_id);
        }

        if ($request->filled('pallet_type_id')) {
            $query->whereHas('pallet', function($q) use ($request) {
                $q->where('pallet_type_id', $request->pallet_type_id);
            });
        }

        if ($request->filled('pallet_name')) {
            $query->where('pallet_name', 'like', '%' . $request->pallet_name . '%');
        }

        if ($request->filled('pallet_code')) {
            $query->where('pallet_code', 'like', '%' . $request->pallet_code . '%');
        }

        $stocks = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $stocks
        ]);
    }

    public function transactionReport(Request $request)
    {
        $query = PalletTransaction::with(['invoice', 'sourceLocation', 'destinationLocation', 'vendor', 'pallet.palletType']);

        if ($request->filled('transaction_no')) {
            $query->where('transaction_no', 'like', '%' . $request->transaction_no . '%');
        }

        if ($request->filled('invoice_no')) {
            $query->whereHas('invoice', function($q) use ($request) {
                $q->where('invoice_no', 'like', '%' . $request->invoice_no . '%');
            });
        }

        if ($request->filled('vendor_id')) {
            $query->where('vendor_id', $request->vendor_id);
        }

        if ($request->filled('location_id')) {
            $query->where(function($q) use ($request) {
                $q->where('source_location_id', $request->location_id)
                  ->orWhere('destination_location_id', $request->location_id);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('from_date')) {
            $query->whereDate('dispatch_at', '>=', $request->from_date);
        }

        if ($request->filled('to_date')) {
            $query->whereDate('dispatch_at', '<=', $request->to_date);
        }

        $transactions = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $transactions
        ]);
    }
}
