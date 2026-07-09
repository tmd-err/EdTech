<?php

namespace App\Policies;

use App\Models\Exam;
use App\Models\User;

class ExamPolicy
{
    public function view(User $user, Exam $exam): bool
    {
        return $user->id === $exam->created_by;
    }

    public function update(User $user, Exam $exam): bool
    {
        return $user->id === $exam->created_by && $exam->status === 'draft';
    }

    public function delete(User $user, Exam $exam): bool
    {
        return $user->id === $exam->created_by && $exam->status === 'draft';
    }

    public function publish(User $user, Exam $exam): bool
    {
        return $user->id === $exam->created_by
            && in_array($exam->status, ['draft', 'published'], true);
    }
}
