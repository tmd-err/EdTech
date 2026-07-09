<?php

namespace App\Services;

use App\Events\ExamExpired;
use App\Models\Exam;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ExamExpirationService
{
    /**
     * Close exams that have passed their end date and notify connected clients.
     */
    public function expireDueExams(): int
    {
        $expiredCount = 0;

        Exam::query()
            ->where('ends_at', '<=', now())
            ->whereIn('status', ['published', 'open'])
            ->each(function (Exam $exam) use (&$expiredCount) {
                $exam->update(['status' => 'closed']);
                broadcast(new ExamExpired($exam->id));
                $expiredCount++;
            });

        return $expiredCount;
    }

    public function assertExamActive(Exam $exam): void
    {
        if (now()->greaterThan($exam->ends_at)) {
            throw new HttpException(403, 'Exam expired');
        }

        if ($exam->status === 'closed') {
            throw new HttpException(403, 'Exam expired');
        }

        if (now()->lessThan($exam->starts_at)) {
            throw new HttpException(403, 'Exam has not started yet');
        }
    }
}
