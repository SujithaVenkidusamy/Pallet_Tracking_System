<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class LocationType extends Model
{
    use Auditable;

    protected $fillable = ['type_name', 'status', 'created_by', 'updated_by'];

    public function locations()
    {
        return $this->hasMany(Location::class);
    }
}
