<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Choice extends Model
{
    protected $fillable = [
        'content',
        'is_correct',
        'question_id',
    ];

    protected function casts(): array
    {
        return [
            'is_correct' => 'boolean',
        ];
    }

    // Un choix appartient a une question
    public function question()
    {
        return $this->belongsTo(Question::class);
    }

    // Un choix a plusieurs reponses
    public function answers()
    {
        return $this->hasMany(Answer::class);
    }
}
