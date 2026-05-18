<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\Auditable;

class Warehouse extends Model
{
    use SoftDeletes, Auditable;

    protected $fillable = ['warehouse_name', 'location_id', 'status', 'created_by', 'updated_by'];

    public function location()
    {
        return $this->belongsTo(Location::class);
    }
}
