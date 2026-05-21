<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\Auditable;

class PalletType extends Model
{
    use Auditable;

    protected $fillable = ['type_name', 'status', 'created_by', 'updated_by'];

    public function pallets()
    {
        return $this->hasMany(Pallet::class);
    }
}
