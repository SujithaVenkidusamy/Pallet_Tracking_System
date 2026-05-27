<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\Auditable;

class Pallet extends Model
{
    use SoftDeletes, Auditable;

    protected $fillable = [
        'pallet_code', 
        'pallet_name', 
        'location_id',
        'pallet_type_id',
        'status', 
        'no_of_bins',
        'no_of_inserts',
        'no_of_pad',
        'no_of_top',
        'created_by', 
        'updated_by'
    ];

    protected $casts = [
        'no_of_bins' => 'integer',
        'no_of_inserts' => 'integer',
        'no_of_pad' => 'integer',
        'no_of_top' => 'integer',
    ];

    public function products()
    {
        return $this->hasMany(Product::class);
    }

    public function location()
    {
        return $this->belongsTo(Location::class);
    }

    public function palletType()
    {
        return $this->belongsTo(PalletType::class);
    }
}

