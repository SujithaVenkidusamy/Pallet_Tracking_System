<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Role extends Model
{
    use HasFactory;
    protected $fillable = ['role_name', 'role_code', 'permissions', 'status', 'created_by'];
    protected $casts = ['permissions' => 'json'];
}
