<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\Auditable;

class Location extends Model
{
    use SoftDeletes, Auditable;

    protected $fillable = ['location_name', 'location_code', 'status', 'created_by', 'updated_by'];

    public function warehouses()
    {
        return $this->hasMany(Warehouse::class);
    }

    public function users()
    {
        return $this->hasMany(User::class);
    }
}
