<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Pallet;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['pallet' => function($q) {
            $q->withCount('products');
        }]);
        if ($request->has('search')) {
            $query->where('product_name', 'like', '%' . $request->search . '%')
                  ->orWhere('product_code', 'like', '%' . $request->search . '%');
        }
        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_code' => 'required|unique:products',
            'product_name' => 'required',
            'pallet_id' => 'required|exists:pallets,id',
            'status' => 'required|in:0,1',
            'product_per_pallet' => 'nullable|integer|min:0',
        ]);
        
        // Auto-map pallet details
        $pallet = Pallet::find($validated['pallet_id']);
        $validated['pallet_name'] = $pallet->pallet_name;
        $validated['pallet_code'] = $pallet->pallet_code;
        
        $product = Product::create($validated);
        return response()->json(['success' => true, 'data' => $product]);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $validated = $request->validate([
            'product_code' => 'required|unique:products,product_code,' . $id,
            'product_name' => 'required',
            'pallet_id' => 'required|exists:pallets,id',
            'status' => 'required|in:0,1',
            'product_per_pallet' => 'nullable|integer|min:0',
        ]);
        
        // Auto-map pallet details
        $pallet = Pallet::find($validated['pallet_id']);
        $validated['pallet_name'] = $pallet->pallet_name;
        $validated['pallet_code'] = $pallet->pallet_code;
        
        $product->update($validated);
        return response()->json(['success' => true, 'data' => $product]);
    }

    public function destroy($id)
    {
        Product::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Product deleted']);
    }

    public function show($id)
    {
        $product = Product::with('pallet')->findOrFail($id);
        return response()->json(['success' => true, 'data' => $product]);
    }
}
