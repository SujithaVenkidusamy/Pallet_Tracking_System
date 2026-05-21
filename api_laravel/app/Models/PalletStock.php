<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PalletStock extends Model
{
    protected $fillable = [
        'pallet_id',
        'pallet_code',
        'pallet_name',
        'location_id',
        'vendor_id',
        'curr_stock',
        'in_transit',
        'defective',
    ];

    public function pallet()
    {
        return $this->belongsTo(Pallet::class);
    }

    public function location()
    {
        return $this->belongsTo(Location::class);
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }
}
