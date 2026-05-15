<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Warehouse extends Model
{
    use HasFactory, SoftDeletes;
    protected $fillable = ['warehouse_name', 'warehouse_code', 'location_id', 'status', 'created_by', 'updated_by'];

    public function location()
    {
        return $this->belongsTo(Location::class);
    }
}
