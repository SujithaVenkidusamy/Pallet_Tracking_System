<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pallet;
use Illuminate\Http\Request;

class PalletController extends Controller
{
    public function index(Request $request)
    {
        $query = Pallet::with(['location', 'palletType']);
        if ($request->has('search')) {
            $query->where(function($q) use ($request) {
                $q->where('pallet_name', 'like', '%' . $request->search . '%')
                  ->orWhere('pallet_code', 'like', '%' . $request->search . '%');
            });
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'pallet_code' => 'required|unique:pallets',
            'pallet_name' => 'required',
            'location_id' => 'nullable|exists:locations,id',
            'pallet_type_id' => 'nullable|exists:pallet_types,id',
            'status' => 'required|in:0,1',
            'no_of_bins' => 'required|integer|min:0',
            'no_of_inserts' => 'required|integer|min:0',
            'no_of_pad' => 'required|integer|min:0',
            'no_of_top' => 'required|integer|min:0',
        ]);
        
        $pallet = Pallet::create($validated);
        return response()->json(['success' => true, 'data' => $pallet->load(['location', 'palletType'])]);
    }

    public function update(Request $request, $id)
    {
        $pallet = Pallet::findOrFail($id);
        $validated = $request->validate([
            'pallet_code' => 'required|unique:pallets,pallet_code,' . $id,
            'pallet_name' => 'required',
            'location_id' => 'nullable|exists:locations,id',
            'pallet_type_id' => 'nullable|exists:pallet_types,id',
            'status' => 'required|in:0,1',
            'no_of_bins' => 'required|integer|min:0',
            'no_of_inserts' => 'required|integer|min:0',
            'no_of_pad' => 'required|integer|min:0',
            'no_of_top' => 'required|integer|min:0',
        ]);
        
        $pallet->update($validated);
        return response()->json(['success' => true, 'data' => $pallet->load(['location', 'palletType'])]);
    }

    public function destroy($id)
    {
        Pallet::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Pallet deleted']);
    }

    public function show($id)
    {
        $pallet = Pallet::with(['location', 'palletType'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $pallet]);
    }
}
