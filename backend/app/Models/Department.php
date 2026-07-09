<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    protected $fillable = ['name'];

    // Un departement a plusieurs users
    public function users()
    {
        return $this->hasMany(User::class);
    }

    // Un departement a plusieurs examens
    public function exams()
    {
        return $this->hasMany(Exam::class);
    }
}