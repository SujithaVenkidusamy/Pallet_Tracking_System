<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\Auditable;

class Pallet extends Model
{
    use SoftDeletes, Auditable;

    protected $fillable = ['pallet_code', 'pallet_name', 'status', 'created_by', 'updated_by'];

    public function products()
    {
        return $this->hasMany(Product::class);
    }
}
