<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Answer extends Model
{
    protected $fillable = [
        'attempt_id',
        'question_id',
        'choice_id',
    ];

    // Une reponse appartient a un passage
    public function attempt()
    {
        return $this->belongsTo(Attempt::class);
    }

    // Une reponse appartient a une question
    public function question()
    {
        return $this->belongsTo(Question::class);
    }

    // Une reponse appartient a un choix
    public function choice()
    {
        return $this->belongsTo(Choice::class);
    }
}