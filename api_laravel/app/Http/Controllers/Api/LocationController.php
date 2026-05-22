<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function index(Request $request)
    {
        $query = Location::with('locationType');
        if ($request->has('search')) {
            $query->where(function($q) use ($request) {
                $q->where('location_name', 'like', '%' . $request->search . '%')
                  ->orWhere('location_code', 'like', '%' . $request->search . '%');
            });
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'location_code' => 'required|unique:locations',
            'location_name' => 'required',
            'location_type_id' => 'nullable|exists:location_types,id',
            'address_city' => 'nullable|string',
            'address_district' => 'nullable|string',
            'address_region' => 'nullable|string',
            'status' => 'required|in:0,1',
        ]);
        
        $location = Location::create($validated);
        return response()->json(['success' => true, 'data' => $location->load('locationType')]);
    }

    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        $validated = $request->validate([
            'location_code' => 'required|unique:locations,location_code,' . $id,
            'location_name' => 'required',
            'location_type_id' => 'nullable|exists:location_types,id',
            'address_city' => 'nullable|string',
            'address_district' => 'nullable|string',
            'address_region' => 'nullable|string',
            'status' => 'required|in:0,1',
        ]);
        
        $location->update($validated);
        return response()->json(['success' => true, 'data' => $location->load('locationType')]);
    }

    public function destroy($id)
    {
        Location::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Location deleted']);
    }

    public function show($id)
    {
        $location = Location::with('locationType')->findOrFail($id);
        return response()->json(['success' => true, 'data' => $location]);
    }
}
