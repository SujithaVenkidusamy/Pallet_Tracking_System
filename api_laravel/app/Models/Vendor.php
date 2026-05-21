<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Vendor extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'vendor_code',
        'name',
        'contact_person',
        'mobile_no',
        'email',
        'password',
        'address',
        'role_id',
        'status',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    public function locations()
    {
        return $this->belongsToMany(Location::class, 'vendor_locations')
                    ->withPivot('status')
                    ->withTimestamps();
    }

}
