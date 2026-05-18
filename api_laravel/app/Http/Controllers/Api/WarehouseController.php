<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\Request;

class WarehouseController extends Controller
{
    public function index(Request $request)
    {
        $query = Warehouse::with('location');
        if ($request->has('search')) {
            $query->where('warehouse_name', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'warehouse_name' => 'required',
            'location_id' => 'required|exists:locations,id',
            'status' => 'required|in:0,1',
        ]);
        
        $warehouse = Warehouse::create($validated);
        return response()->json(['success' => true, 'data' => $warehouse]);
    }

    public function update(Request $request, $id)
    {
        $warehouse = Warehouse::findOrFail($id);
        $validated = $request->validate([
            'warehouse_name' => 'required',
            'location_id' => 'required|exists:locations,id',
            'status' => 'required|in:0,1',
        ]);
        
        $warehouse->update($validated);
        return response()->json(['success' => true, 'data' => $warehouse]);
    }

    public function destroy($id)
    {
        Warehouse::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Warehouse deleted']);
    }
}
