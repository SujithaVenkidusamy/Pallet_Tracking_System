<?php

namespace App\Repositories\Masters;

use App\Models\Pallet;
use App\Repositories\BaseRepository;

class PalletRepository extends BaseRepository
{
    public function __construct(Pallet $model)
    {
        parent::__construct($model);
    }
}
