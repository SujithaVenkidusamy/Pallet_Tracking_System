<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasFactory;
    protected $fillable = ['user_id', 'action', 'module', 'description', 'old_values', 'new_values', 'ip_address'];
    protected $casts = [
        'old_values' => 'json',
        'new_values' => 'json'
    ];

    public function user() {
        return $this->belongsTo(User::class);
    }
}
