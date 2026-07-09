<?php

namespace App\Services;

use App\Models\Attempt;
use Carbon\Carbon;

class ExamTimerService
{
    public function getRemainingSeconds(Attempt $attempt): int
    {
        if ($attempt->status !== 'in_progress' || !$attempt->started_at) {
            return 0;
        }

        $startedAt = Carbon::parse($attempt->started_at);
        $durationMinutes = $attempt->exam->duration;
        $endTime = $startedAt->addMinutes($durationMinutes);

        if (now()->greaterThan($endTime)) {
            return 0;
        }

        return now()->diffInSeconds($endTime, false);
    }
}