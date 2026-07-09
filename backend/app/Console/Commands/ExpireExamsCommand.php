<?php

namespace App\Console\Commands;

use App\Services\ExamExpirationService;
use Illuminate\Console\Command;

class ExpireExamsCommand extends Command
{
    protected $signature = 'exams:expire';

    protected $description = 'Close expired exams and broadcast ExamExpired events';

    public function handle(ExamExpirationService $expirationService): int
    {
        $count = $expirationService->expireDueExams();

        $this->info("Expired {$count} exam(s).");

        return self::SUCCESS;
    }
}
