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
            'contact_person' => 'nullable|string',
            'mobile_no' => 'nullable|string',
            'email' => 'required|email|unique:vendors',
            'password' => 'nullable|min:6',
            'address' => 'nullable|string',
            'role_id' => 'required|exists:roles,id',
            'status' => 'required|in:0,1',
            'location_ids' => 'nullable|array',
            'location_ids.*' => 'exists:locations,id',
        ]);
        
        $password = $request->password ?: 'password';
        $validated['password'] = Hash::make($password);
        
        $vendor = DB::transaction(function() use ($validated) {
            $vendor = Vendor::create($validated);
            if (!empty($validated['location_ids'])) {
                // Sync locations, defaulting status to 1 (active)
                $syncData = [];
                foreach ($validated['location_ids'] as $locId) {
                    $syncData[$locId] = ['status' => 1];
                }
                $vendor->locations()->sync($syncData);
            }
            return $vendor;
        });
        
        return response()->json(['success' => true, 'data' => $vendor->load(['role', 'locations'])]);
    }

    public function update(Request $request, $id)
    {
        $vendor = Vendor::findOrFail($id);
        
        $validated = $request->validate([
            'vendor_code' => 'required|unique:vendors,vendor_code,' . $id,
            'name' => 'required',
            'contact_person' => 'nullable|string',
            'mobile_no' => 'nullable|string',
            'email' => 'required|email|unique:vendors,email,' . $id,
            'address' => 'nullable|string',
            'role_id' => 'required|exists:roles,id',
            'status' => 'required|in:0,1',
            'location_ids' => 'nullable|array',
            'location_ids.*' => 'exists:locations,id',
        ]);
        
        if ($request->filled('password')) {
            $validated['password'] = Hash::make($request->password);
        }
        
        DB::transaction(function() use ($vendor, $validated) {
            $vendor->update($validated);
            if (isset($validated['location_ids'])) {
                $syncData = [];
                foreach ($validated['location_ids'] as $locId) {
                    $syncData[$locId] = ['status' => 1];
                }
                $vendor->locations()->sync($syncData);
            } else {
                $vendor->locations()->detach();
            }
        });
        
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
