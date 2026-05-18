<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pallet;
use Illuminate\Http\Request;

class PalletController extends Controller
{
    public function index(Request $request)
    {
        $query = Pallet::query();
        if ($request->has('search')) {
            $query->where('pallet_name', 'like', '%' . $request->search . '%')
                  ->orWhere('pallet_code', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'pallet_code' => 'required|unique:pallets',
            'pallet_name' => 'required',
            'status' => 'required|in:0,1',
        ]);
        
        $pallet = Pallet::create($validated);
        return response()->json(['success' => true, 'data' => $pallet]);
    }

    public function update(Request $request, $id)
    {
        $pallet = Pallet::findOrFail($id);
        $validated = $request->validate([
            'pallet_code' => 'required|unique:pallets,pallet_code,' . $id,
            'pallet_name' => 'required',
            'status' => 'required|in:0,1',
        ]);
        
        $pallet->update($validated);
        return response()->json(['success' => true, 'data' => $pallet]);
    }

    public function destroy($id)
    {
        Pallet::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Pallet deleted']);
    }
}
