<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class PalletTransaction extends Model
{
    use Auditable;

    protected $fillable = [
        'transaction_no',
        'invoice_id',
        'dc_no',
        'dc_date',
        'dc_type',
        'source_location_id',
        'destination_location_id',
        'vendor_id',
        'pallet_id',
        'pallet_code',
        'dispatch_qty',
        'acknowledged_qty',
        'defective_qty',
        'status',
        'dispatch_remarks',
        'acknowledgement_remarks',
        'dispatch_at',
        'acknowledged_at',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'dispatch_at' => 'datetime',
        'acknowledged_at' => 'datetime',
        'dc_date' => 'date',
    ];

    public function invoice()
    {
        return $this->belongsTo(Invoice::class);
    }

    public function sourceLocation()
    {
        return $this->belongsTo(Location::class, 'source_location_id');
    }

    public function destinationLocation()
    {
        return $this->belongsTo(Location::class, 'destination_location_id');
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }

    public function pallet()
    {
        return $this->belongsTo(Pallet::class);
    }
}
