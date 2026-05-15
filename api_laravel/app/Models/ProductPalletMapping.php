<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductPalletMapping extends Model
{
    use HasFactory;
    protected $fillable = ['product_id', 'pallet_id', 'remarks', 'created_by'];

    public function product() {
        return $this->belongsTo(Product::class);
    }

    public function pallet() {
        return $this->belongsTo(Pallet::class);
    }
}
