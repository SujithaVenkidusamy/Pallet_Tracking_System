<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class VendorController extends Controller
{
    public function index(Request $request)
    {
        $query = Vendor::with(['role', 'locations']);
        
        if ($request->has('search') && !empty($request->search)) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%')
                  ->orWhere('vendor_code', 'like', '%' . $request->search . '%');
            });
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'vendor_code' => 'required|unique:vendors',
            'name' => 'required',
            'status' => 'required|in:0,1',
        ]);
        
        $vendor = Vendor::create($validated);
        return response()->json(['success' => true, 'data' => $vendor->load(['role', 'locations'])]);
    }

    public function update(Request $request, $id)
    {
        $vendor = Vendor::findOrFail($id);
        
        $validated = $request->validate([
            'vendor_code' => 'required|unique:vendors,vendor_code,' . $id,
            'name' => 'required',
            'status' => 'required|in:0,1',
        ]);
        
        $vendor->update($validated);
        return response()->json(['success' => true, 'data' => $vendor->load(['role', 'locations'])]);
    }

    public function destroy($id)
    {
        $vendor = Vendor::findOrFail($id);
        
        DB::transaction(function() use ($vendor) {
            $vendor->locations()->detach();
            $vendor->delete();
        });
        
        return response()->json(['success' => true, 'message' => 'Vendor deleted']);
    }

    public function show($id)
    {
        $vendor = Vendor::with(['role', 'locations'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $vendor]);
    }
}
