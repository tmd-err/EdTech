<?php

namespace App\Policies;

use App\Models\Attempt;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class AttemptPolicy
{
    use HandlesAuthorization;

    public function view(User $user, Attempt $attempt)
    {
        return $user->id === $attempt->user_id;
    }

    public function update(User $user, Attempt $attempt)
    {
        return $user->id === $attempt->user_id && $attempt->status === 'in_progress';
    }
}