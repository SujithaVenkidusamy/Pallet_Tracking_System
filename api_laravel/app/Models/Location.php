<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\Auditable;

class Location extends Model
{
    use SoftDeletes, Auditable;

    protected $fillable = [
        'location_name', 
        'location_code', 
        'location_type_id',
        'address_city',
        'address_district',
        'address_region',
        'status', 
        'created_by', 
        'updated_by'
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function locationType()
    {
        return $this->belongsTo(LocationType::class);
    }

    public function vendors()
    {
        return $this->belongsToMany(Vendor::class, 'vendor_locations')
                    ->withPivot('status')
                    ->withTimestamps();
    }
}

