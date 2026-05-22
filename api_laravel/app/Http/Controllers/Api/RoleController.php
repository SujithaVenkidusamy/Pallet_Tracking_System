<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    public function index(Request $request)
    {
        $query = Role::query();
        if ($request->has('search')) {
            $query->where('role_name', 'like', '%' . $request->search . '%')
                  ->orWhere('role_code', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'role_name' => 'required',
            'role_code' => 'required|unique:roles',
            'permissions' => 'nullable|array',
            'status' => 'required|in:0,1',
        ]);
        
        $role = Role::create($validated);
        return response()->json(['success' => true, 'data' => $role]);
    }

    public function update(Request $request, $id)
    {
        $role = Role::findOrFail($id);
        $validated = $request->validate([
            'role_name' => 'required',
            'role_code' => 'required|unique:roles,role_code,' . $id,
            'permissions' => 'nullable|array',
            'status' => 'required|in:0,1',
        ]);
        
        $role->update($validated);
        return response()->json(['success' => true, 'data' => $role]);
    }

    public function destroy($id)
    {
        Role::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Role deleted']);
    }

    public function show($id)
    {
        $role = Role::findOrFail($id);
        return response()->json(['success' => true, 'data' => $role]);
    }
}
