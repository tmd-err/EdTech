<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'level',
        'is_active',
        'department_id',
        'status'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    // Un user appartient a un département si etudiant
    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    // s'il est enseignant
    public function createdExams()
    {
        return $this->hasMany(Exam::class, 'created_by');
    }

    // Un etudiant a plusieurs passages si etudiant
    public function attempts()
    {
        return $this->hasMany(Attempt::class);
    }

    // Un etudiant a plusieurs feedbacks si etudiant
    public function feedbacks()
    {
        return $this->hasMany(Feedback::class);
    }
}
