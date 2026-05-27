<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    use HasFactory;
    protected $fillable = [
        'invoice_no', 'dc_no', 'invoice_date', 'plant', 
        'pallet_id', 'product_id', 'qty', 'customer_name', 
        'from_location_id', 'to_location_id', 'vendor_id', 'status', 
        'pallet_mode', 'remarks', 'sap_sync_at'
    ];

    public function pallet() {
        return $this->belongsTo(Pallet::class);
    }

    public function product() {
        return $this->belongsTo(Product::class);
    }

    public function vendor() {
        return $this->belongsTo(Vendor::class);
    }


    public function fromLocation() {
        return $this->belongsTo(Location::class, 'from_location_id');
    }

    public function toLocation() {
        return $this->belongsTo(Location::class, 'to_location_id');
    }

    public function movements() {
        return $this->hasMany(PalletMovement::class);
    }
}
