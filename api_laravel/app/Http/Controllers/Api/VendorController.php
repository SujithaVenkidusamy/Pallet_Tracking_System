<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class VendorController extends Controller
{
    public function index(Request $request)
    {
        $query = Vendor::with(['role', 'warehouse']);
        
        if ($request->has('search') && !empty($request->search)) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required',
            'email' => 'required|email|unique:vendors',
            'password' => 'nullable|min:6',
            'role_id' => 'required|exists:roles,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'status' => 'required|in:0,1',
        ]);
        
        $password = $request->password ?: 'password';
        $validated['password'] = Hash::make($password);
        $vendor = Vendor::create($validated);
        
        return response()->json(['success' => true, 'data' => $vendor]);
    }

    public function update(Request $request, $id)
    {
        $vendor = Vendor::findOrFail($id);
        
        $validated = $request->validate([
            'name' => 'required',
            'email' => 'required|email|unique:vendors,email,' . $id,
            'role_id' => 'required|exists:roles,id',
            'warehouse_id' => 'required|exists:warehouses,id',
            'status' => 'required|in:0,1',
        ]);
        
        if ($request->filled('password')) {
            $validated['password'] = Hash::make($request->password);
        }
        
        $vendor->update($validated);
        return response()->json(['success' => true, 'data' => $vendor]);
    }

    public function destroy($id)
    {
        $vendor = Vendor::findOrFail($id);
        
        $vendor->delete();
        return response()->json(['success' => true, 'message' => 'Vendor deleted']);
    }
}
