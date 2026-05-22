<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LocationType;
use Illuminate\Http\Request;

class LocationTypeController extends Controller
{
    public function index(Request $request)
    {
        $query = LocationType::query();
        if ($request->has('search')) {
            $query->where('type_name', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type_name' => 'required|unique:location_types',
            'status' => 'required|in:0,1',
        ]);

        $locationType = LocationType::create($validated);
        return response()->json(['success' => true, 'data' => $locationType]);
    }

    public function update(Request $request, $id)
    {
        $locationType = LocationType::findOrFail($id);
        $validated = $request->validate([
            'type_name' => 'required|unique:location_types,type_name,' . $id,
            'status' => 'required|in:0,1',
        ]);

        $locationType->update($validated);
        return response()->json(['success' => true, 'data' => $locationType]);
    }

    public function destroy($id)
    {
        LocationType::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Location Type deleted']);
    }

    public function show($id)
    {
        $locationType = LocationType::findOrFail($id);
        return response()->json(['success' => true, 'data' => $locationType]);
    }
}
