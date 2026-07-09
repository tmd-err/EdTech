<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    protected $table = 'feedbacks';
    
    protected $fillable = [
        'user_id',
        'exam_id',
        'comment',
        'rating',
    ];

    // Un feedback appartient a un etudiant
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Un feedback appartient a un examen
    public function exam()
    {
        return $this->belongsTo(Exam::class);
    }
}