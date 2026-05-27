<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::with(['role', 'location', 'vendor.locations']);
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
        $role = Role::findOrFail($request->role_id);
        $isVendor = ($role->role_code === 'VENDOR');

        if ($isVendor) {
            $validated = $request->validate([
                'name' => 'required',
                'email' => 'required|email|unique:users,email|unique:vendors,email',
                'password' => 'required|min:6',
                'role_id' => 'required|exists:roles,id',
                'vendor_id' => 'required|exists:vendors,id',
                'status' => 'required|in:0,1',
                'contact_person' => 'nullable|string',
                'mobile_no' => 'nullable|string',
                'address' => 'nullable|string',
                'location_ids' => 'nullable|array',
                'location_ids.*' => 'exists:locations,id',
            ]);

            $validated['password'] = Hash::make($validated['password']);
            $validated['location_id'] = !empty($validated['location_ids']) ? $validated['location_ids'][0] : null;

            $user = DB::transaction(function() use ($validated, $request) {
                $user = User::create($validated);

                // Update the Vendor credentials and info
                $vendor = Vendor::findOrFail($request->vendor_id);
                $vendor->update([
                    'email' => $request->email,
                    'password' => $validated['password'],
                    'contact_person' => $request->contact_person,
                    'mobile_no' => $request->mobile_no,
                    'address' => $request->address,
                    'role_id' => $request->role_id,
                ]);

                if (!empty($request->location_ids)) {
                    $syncData = [];
                    foreach ($request->location_ids as $locId) {
                        $syncData[$locId] = ['status' => 1];
                    }
                    $vendor->locations()->sync($syncData);
                } else {
                    $vendor->locations()->detach();
                }

                return $user;
            });

            return response()->json(['success' => true, 'data' => $user->load(['role', 'location', 'vendor.locations'])]);
        } else {
            $validated = $request->validate([
                'name' => 'required',
                'email' => 'required|email|unique:users,email',
                'password' => 'nullable|min:6',
                'role_id' => 'required|exists:roles,id',
                'location_id' => 'required|exists:locations,id',
                'status' => 'required|in:0,1',
            ]);

            $password = $request->password ?: 'password';
            $validated['password'] = Hash::make($password);
            
            $user = User::create($validated);
            return response()->json(['success' => true, 'data' => $user->load(['role', 'location', 'vendor'])]);
        }
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $role = Role::findOrFail($request->role_id);
        $isVendor = ($role->role_code === 'VENDOR');

        if ($isVendor) {
            $validated = $request->validate([
                'name' => 'required',
                'email' => 'required|email|unique:users,email,' . $id . '|unique:vendors,email,' . $user->vendor_id,
                'role_id' => 'required|exists:roles,id',
                'vendor_id' => 'required|exists:vendors,id',
                'status' => 'required|in:0,1',
                'contact_person' => 'nullable|string',
                'mobile_no' => 'nullable|string',
                'address' => 'nullable|string',
                'location_ids' => 'nullable|array',
                'location_ids.*' => 'exists:locations,id',
            ]);

            if ($request->filled('password')) {
                $validated['password'] = Hash::make($request->password);
            }

            $validated['location_id'] = !empty($validated['location_ids']) ? $validated['location_ids'][0] : null;

            $user = DB::transaction(function() use ($user, $validated, $request) {
                $user->update($validated);

                // Update the Vendor credentials and info
                $vendor = Vendor::findOrFail($request->vendor_id);
                $vendorData = [
                    'email' => $request->email,
                    'contact_person' => $request->contact_person,
                    'mobile_no' => $request->mobile_no,
                    'address' => $request->address,
                    'role_id' => $request->role_id,
                ];
                if ($request->filled('password')) {
                    $vendorData['password'] = Hash::make($request->password);
                }
                $vendor->update($vendorData);

                if (!empty($request->location_ids)) {
                    $syncData = [];
                    foreach ($request->location_ids as $locId) {
                        $syncData[$locId] = ['status' => 1];
                    }
                    $vendor->locations()->sync($syncData);
                } else {
                    $vendor->locations()->detach();
                }

                return $user;
            });

            return response()->json(['success' => true, 'data' => $user->load(['role', 'location', 'vendor.locations'])]);
        } else {
            $validated = $request->validate([
                'name' => 'required',
                'email' => 'required|email|unique:users,email,' . $id,
                'role_id' => 'required|exists:roles,id',
                'location_id' => 'required|exists:locations,id',
                'status' => 'required|in:0,1',
            ]);

            if ($request->filled('password')) {
                $validated['password'] = Hash::make($request->password);
            }

            // Clear vendor association if switching role away from Vendor
            $validated['vendor_id'] = null;

            $user->update($validated);
            return response()->json(['success' => true, 'data' => $user->load(['role', 'location', 'vendor'])]);
        }
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(['success' => true, 'message' => 'User deleted']);
    }

    public function show($id)
    {
        $user = User::with(['role', 'location', 'vendor.locations'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $user]);
    }
}
