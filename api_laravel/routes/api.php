<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\PalletController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VendorController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\MasterController;
use App\Http\Controllers\Api\LocationTypeController;
use App\Http\Controllers\Api\PalletTypeController;
use App\Http\Controllers\Api\PalletStockController;
use Illuminate\Support\Facades\Route;


Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Dropdowns for forms (Active records only)
    Route::get('/masters/dropdowns', [MasterController::class, 'dropdowns']);

    // Master Routes (CRUD)
    Route::apiResource('pallets', PalletController::class);
    Route::apiResource('locations', LocationController::class);
    Route::apiResource('roles', RoleController::class);
    Route::apiResource('users', UserController::class);
    Route::apiResource('vendors', VendorController::class);
    Route::apiResource('products', ProductController::class);
    Route::apiResource('location-types', LocationTypeController::class);
    Route::apiResource('pallet-types', PalletTypeController::class);
    Route::apiResource('pallet-stocks', PalletStockController::class);
    
    // Inventory / Pallet Tracking
    Route::get('/inventory', [InventoryController::class, 'index']);
    Route::post('/inventory/sync', [InventoryController::class, 'sync']);
    Route::post('/inventory/transfer', [InventoryController::class, 'initiateTransfer']);
    Route::put('/inventory/{id}', [InventoryController::class, 'update']);
    Route::get('/inventory/{id}/history', [InventoryController::class, 'history']);

    // Reports
    Route::get('/reports/pallet-stock', [PalletStockController::class, 'stockReport']);
    Route::get('/reports/pallet-transactions', [PalletStockController::class, 'transactionReport']);


    // Dashboard
    Route::get('/dashboard/stats', function() {
        return response()->json([
            'success' => true,
            'data' => [
                'total_pallets' => \App\Models\Pallet::count(),
                'in_transit' => \App\Models\PalletTransaction::where('status', 'IN-TRANSIT')->count(),
                'delivered' => \App\Models\PalletTransaction::where('status', 'DELIVERED')->count(),
                'total_users' => \App\Models\User::count() + \App\Models\Vendor::count(),
                'recent_movements' => \App\Models\PalletMovement::with(['user', 'vendor', 'location'])->orderBy('created_at', 'desc')->take(5)->get()
            ]
        ]);
    });
});
