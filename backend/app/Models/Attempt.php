<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attempt extends Model
{
    protected $fillable = [
        'user_id',
        'exam_id',
        'score',
        'status',
        'started_at',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'submitted_at' => 'datetime',
        ];
    }

    // Un passage appartient a un etudiant
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Un passage appartient a un examen
    public function exam()
    {
        return $this->belongsTo(Exam::class);
    }

    // Un passage a plusieurs reponses
    public function answers()
    {
        return $this->hasMany(Answer::class);
    }
}
