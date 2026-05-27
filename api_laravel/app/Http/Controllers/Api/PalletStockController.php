<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PalletStock;
use App\Models\PalletTransaction;
use Illuminate\Http\Request;

class PalletStockController extends Controller
{
    public function index(Request $request)
    {
        $query = PalletStock::with(['pallet.palletType', 'location.locationType', 'vendor']);

        if ($request->has('search') && $request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('pallet_code', 'like', '%' . $search . '%')
                  ->orWhere('pallet_name', 'like', '%' . $search . '%')
                  ->orWhereHas('location', function($ql) use ($search) {
                      $ql->where('location_name', 'like', '%' . $search . '%');
                  })
                  ->orWhereHas('vendor', function($qv) use ($search) {
                      $qv->where('name', 'like', '%' . $search . '%');
                  });
            });
        }

        if ($request->filled('location_id')) {
            $query->where('location_id', $request->location_id);
        }

        $user = $request->user();
        $vendorId = null;
        if ($user) {
            if ($user instanceof \App\Models\Vendor) {
                $vendorId = $user->id;
            } elseif ($user instanceof \App\Models\User && $user->vendor_id) {
                $vendorId = $user->vendor_id;
            }
        }

        if ($vendorId) {
            $query->where('vendor_id', $vendorId);
        } else {
            if ($request->filled('vendor_id')) {
                $query->where('vendor_id', $request->vendor_id);
            }
        }

        $stocks = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $stocks
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'pallet_id' => 'required|exists:pallets,id',
            'location_id' => 'nullable|exists:locations,id',
            'vendor_id' => 'nullable|exists:vendors,id',
            'curr_stock' => 'required|integer|min:0',
            'in_transit' => 'nullable|integer|min:0',
            'defective' => 'nullable|integer|min:0',
        ]);

        $exists = PalletStock::where('pallet_id', $validated['pallet_id'])
            ->where('location_id', $validated['location_id'] ?? null)
            ->where('vendor_id', $validated['vendor_id'] ?? null)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Stock entry for this pallet, location, and vendor combination already exists.'
            ], 422);
        }

        $pallet = \App\Models\Pallet::findOrFail($validated['pallet_id']);

        $stock = PalletStock::create([
            'pallet_id' => $pallet->id,
            'pallet_code' => $pallet->pallet_code,
            'pallet_name' => $pallet->pallet_name,
            'location_id' => $validated['location_id'] ?? null,
            'vendor_id' => $validated['vendor_id'] ?? null,
            'curr_stock' => $validated['curr_stock'],
            'in_transit' => $validated['in_transit'] ?? 0,
            'defective' => $validated['defective'] ?? 0,
        ]);

        return response()->json([
            'success' => true,
            'data' => $stock->load(['pallet.palletType', 'location.locationType', 'vendor'])
        ]);
    }

    public function update(Request $request, $id)
    {
        $stock = PalletStock::findOrFail($id);

        $validated = $request->validate([
            'pallet_id' => 'required|exists:pallets,id',
            'location_id' => 'nullable|exists:locations,id',
            'vendor_id' => 'nullable|exists:vendors,id',
            'curr_stock' => 'required|integer|min:0',
            'in_transit' => 'nullable|integer|min:0',
            'defective' => 'nullable|integer|min:0',
        ]);

        $exists = PalletStock::where('pallet_id', $validated['pallet_id'])
            ->where('location_id', $validated['location_id'] ?? null)
            ->where('vendor_id', $validated['vendor_id'] ?? null)
            ->where('id', '!=', $id)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Another stock entry for this pallet, location, and vendor combination already exists.'
            ], 422);
        }

        $pallet = \App\Models\Pallet::findOrFail($validated['pallet_id']);

        $stock->update([
            'pallet_id' => $pallet->id,
            'pallet_code' => $pallet->pallet_code,
            'pallet_name' => $pallet->pallet_name,
            'location_id' => $validated['location_id'] ?? null,
            'vendor_id' => $validated['vendor_id'] ?? null,
            'curr_stock' => $validated['curr_stock'],
            'in_transit' => $validated['in_transit'] ?? 0,
            'defective' => $validated['defective'] ?? 0,
        ]);

        return response()->json([
            'success' => true,
            'data' => $stock->load(['pallet.palletType', 'location.locationType', 'vendor'])
        ]);
    }

    public function destroy($id)
    {
        $stock = PalletStock::findOrFail($id);
        $stock->delete();

        return response()->json([
            'success' => true,
            'message' => 'Pallet stock deleted successfully'
        ]);
    }

    public function show($id)
    {
        $stock = PalletStock::with(['pallet.palletType', 'location.locationType', 'vendor'])->findOrFail($id);
        return response()->json([
            'success' => true,
            'data' => $stock
        ]);
    }

    public function stockReport(Request $request)
    {
        $query = PalletStock::with(['pallet.palletType', 'location.locationType', 'vendor']);

        if ($request->filled('location_id')) {
            $query->where('location_id', $request->location_id);
        }

        $user = $request->user();
        $vendorId = null;
        if ($user) {
            if ($user instanceof \App\Models\Vendor) {
                $vendorId = $user->id;
            } elseif ($user instanceof \App\Models\User && $user->vendor_id) {
                $vendorId = $user->vendor_id;
            }
        }

        if ($vendorId) {
            $query->where('vendor_id', $vendorId);
        } else {
            if ($request->filled('vendor_id')) {
                $query->where('vendor_id', $request->vendor_id);
            }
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
            $invoiceNo = $request->invoice_no;
            $query->where(function($q) use ($invoiceNo) {
                $q->whereHas('invoice', function($sub) use ($invoiceNo) {
                    $sub->where('invoice_no', 'like', '%' . $invoiceNo . '%');
                })->orWhere('dc_no', 'like', '%' . $invoiceNo . '%');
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
