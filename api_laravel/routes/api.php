<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\PalletController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Master Routes
    Route::apiResource('pallets', PalletController::class);
    
    // Generic Master Routes (Mocked for now)
    Route::get('/locations', function() {
        return response()->json(['success' => true, 'data' => \App\Models\Location::all()]);
    });
    Route::get('/warehouses', function() {
        return response()->json(['success' => true, 'data' => \App\Models\Warehouse::with('location')->get()]);
    });

    // Inventory / Pallet Tracking
    Route::get('/inventory', [InventoryController::class, 'index']);
    Route::post('/inventory/sync', [InventoryController::class, 'sync']);
    Route::put('/inventory/{id}', [InventoryController::class, 'update']);
    Route::get('/inventory/{id}/history', [InventoryController::class, 'history']);

    // Dashboard
    Route::get('/dashboard/stats', function() {
        return response()->json([
            'success' => true,
            'data' => [
                'total_pallets' => \App\Models\Pallet::count(),
                'in_transit' => \App\Models\Invoice::where('status', 'IN-TRANSIT')->count(),
                'received' => \App\Models\Invoice::where('status', 'RECEIVED')->count(),
                'total_users' => \App\Models\User::count(),
            ]
        ]);
    });
});
