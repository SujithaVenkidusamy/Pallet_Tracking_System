<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Masters\PalletService;
use Illuminate\Http\Request;

class PalletController extends Controller
{
    protected $service;

    public function __construct(PalletService $service)
    {
        $this->service = $service;
    }

    public function index(Request $request)
    {
        $pallets = $this->service->getAllPallets($request->all());
        return response()->json(['success' => true, 'data' => $pallets]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'pallet_code' => 'required|unique:pallets',
            'pallet_name' => 'required',
        ]);
        
        $pallet = $this->service->createPallet($request->all());
        return response()->json(['success' => true, 'data' => $pallet]);
    }

    public function update(Request $request, $id)
    {
        $this->service->updatePallet($id, $request->all());
        return response()->json(['success' => true, 'message' => 'Pallet updated']);
    }

    public function destroy($id)
    {
        $this->service->deletePallet($id);
        return response()->json(['success' => true, 'message' => 'Pallet deleted']);
    }
}
