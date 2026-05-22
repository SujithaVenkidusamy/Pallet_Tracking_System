<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\Pallet;
use App\Models\Role;
use App\Models\LocationType;
use App\Models\PalletType;
use App\Models\Vendor;
use Illuminate\Http\Request;

class MasterController extends Controller
{
    public function dropdowns()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'locations' => Location::where('status', 1)->get(['id', 'location_name', 'location_code']),
                'pallets' => Pallet::where('status', 1)->get(['id', 'pallet_name', 'pallet_code', 'location_id']),
                'roles' => Role::where('status', 1)->get(['id', 'role_name', 'role_code']),
                'location_types' => LocationType::where('status', 1)->get(['id', 'type_name']),
                'pallet_types' => PalletType::where('status', 1)->get(['id', 'type_name']),
                'vendors' => Vendor::with('locations:id,location_name')->where('status', 1)->get(['id', 'name', 'vendor_code']),
            ]
        ]);
    }
}

