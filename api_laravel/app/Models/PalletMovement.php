<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PalletMovement extends Model
{
    use HasFactory;
    protected $fillable = ['invoice_id', 'pallet_transaction_id', 'from_status', 'to_status', 'location_id', 'user_id', 'vendor_id', 'remarks'];

    public function invoice() {
        return $this->belongsTo(Invoice::class);
    }

    public function palletTransaction() {
        return $this->belongsTo(PalletTransaction::class, 'pallet_transaction_id');
    }

    public function location() {
        return $this->belongsTo(Location::class);
    }

    public function user() {
        return $this->belongsTo(User::class);
    }

    public function vendor() {
        return $this->belongsTo(Vendor::class);
    }
}
