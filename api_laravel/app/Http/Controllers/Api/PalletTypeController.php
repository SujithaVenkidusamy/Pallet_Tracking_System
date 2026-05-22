<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PalletType;
use Illuminate\Http\Request;

class PalletTypeController extends Controller
{
    public function index(Request $request)
    {
        $query = PalletType::query();
        if ($request->has('search')) {
            $query->where('type_name', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type_name' => 'required|unique:pallet_types',
            'status' => 'required|in:0,1',
        ]);

        $palletType = PalletType::create($validated);
        return response()->json(['success' => true, 'data' => $palletType]);
    }

    public function update(Request $request, $id)
    {
        $palletType = PalletType::findOrFail($id);
        $validated = $request->validate([
            'type_name' => 'required|unique:pallet_types,type_name,' . $id,
            'status' => 'required|in:0,1',
        ]);

        $palletType->update($validated);
        return response()->json(['success' => true, 'data' => $palletType]);
    }

    public function destroy($id)
    {
        PalletType::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Pallet Type deleted']);
    }

    public function show($id)
    {
        $palletType = PalletType::findOrFail($id);
        return response()->json(['success' => true, 'data' => $palletType]);
    }
}
