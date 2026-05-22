<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::with(['role', 'location', 'vendor']);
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
            'email' => 'required|email|unique:users',
            'password' => 'nullable|min:6',
            'role_id' => 'required|exists:roles,id',
            'location_id' => 'required|exists:locations,id',
            'vendor_id' => 'nullable|exists:vendors,id',
            'status' => 'required|in:0,1',
        ]);
        
        $password = $request->password ?: 'password';
        $validated['password'] = Hash::make($password);
        $user = User::create($validated);
        return response()->json(['success' => true, 'data' => $user->load(['role', 'location', 'vendor'])]);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $validated = $request->validate([
            'name' => 'required',
            'email' => 'required|email|unique:users,email,' . $id,
            'role_id' => 'required|exists:roles,id',
            'location_id' => 'required|exists:locations,id',
            'vendor_id' => 'nullable|exists:vendors,id',
            'status' => 'required|in:0,1',
        ]);
        
        if ($request->filled('password')) {
            $validated['password'] = Hash::make($request->password);
        }
        
        $user->update($validated);
        return response()->json(['success' => true, 'data' => $user->load(['role', 'location', 'vendor'])]);
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(['success' => true, 'message' => 'User deleted']);
    }

    public function show($id)
    {
        $user = User::with(['role', 'location', 'vendor'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $user]);
    }
}
