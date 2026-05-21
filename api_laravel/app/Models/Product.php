<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class Product extends Model
{
    use Auditable;

    protected $fillable = [
        'product_code', 
        'product_name', 
        'description', 
        'uom', 
        'pallet_id', 
        'pallet_name', 
        'pallet_code', 
        'status', 
        'product_per_pallet',
        'created_by', 
        'updated_by'
    ];

    public function pallet()
    {
        return $this->belongsTo(Pallet::class);
    }
}
