<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Exam extends Model
{
    protected $fillable = [
        'title',
        'level',
        'duration',
        'total_score',
        'passing_score',
        'max_attempts',
        'starts_at',
        'ends_at',
        'type',
        'status',
        'subject_id',
        'department_id',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    // Un examen appartient a une matiere
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    // Un examen appartient a un departement
    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    // Un examen a ete cree par un enseignant
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Un examen a plusieurs questions
    public function questions()
    {
        return $this->hasMany(Question::class);
    }

    // Un examen a plusieurs passages
    public function attempts()
    {
        return $this->hasMany(Attempt::class);
    }

    // Un examen a plusieurs feedbacks
    public function feedbacks()
    {
        return $this->hasMany(Feedback::class);
    }
}