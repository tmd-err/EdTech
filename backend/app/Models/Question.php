<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    protected $fillable = [
        'content',
        'type',
        'points',
        'multiple_choices',
        'exam_id',
    ];

    protected function casts(): array
    {
        return [
            'multiple_choices' => 'boolean',
        ];
    }

    // Une question appartient a un examen
    public function exam()
    {
        return $this->belongsTo(Exam::class);
    }

    // Une question a plusieurs choix
    public function choices()
    {
        return $this->hasMany(Choice::class);
    }

    // Une question a plusieurs reponses
    public function answers()
    {
        return $this->hasMany(Answer::class);
    }
}