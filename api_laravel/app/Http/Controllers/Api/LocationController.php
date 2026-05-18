<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function index(Request $request)
    {
        $query = Location::query();
        if ($request->has('search')) {
            $query->where('location_name', 'like', '%' . $request->search . '%')
                  ->orWhere('location_code', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'location_code' => 'required|unique:locations',
            'location_name' => 'required',
            'status' => 'required|in:0,1',
        ]);
        
        $location = Location::create($validated);
        return response()->json(['success' => true, 'data' => $location]);
    }

    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        $validated = $request->validate([
            'location_code' => 'required|unique:locations,location_code,' . $id,
            'location_name' => 'required',
            'status' => 'required|in:0,1',
        ]);
        
        $location->update($validated);
        return response()->json(['success' => true, 'data' => $location]);
    }

    public function destroy($id)
    {
        Location::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Location deleted']);
    }
}
