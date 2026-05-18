<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\Pallet;
use App\Models\Role;
use Illuminate\Http\Request;

class MasterController extends Controller
{
    public function dropdowns()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'locations' => Location::where('status', 1)->get(['id', 'location_name', 'location_code']),
                'warehouses' => \App\Models\Warehouse::where('status', 1)->get(['id', 'warehouse_name']),
                'pallets' => Pallet::where('status', 1)->get(['id', 'pallet_name', 'pallet_code']),
                'roles' => Role::where('status', 1)->get(['id', 'role_name', 'role_code']),
            ]
        ]);
    }
}
