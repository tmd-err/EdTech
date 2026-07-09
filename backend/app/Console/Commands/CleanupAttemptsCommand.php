<?php

namespace App\Console\Commands;

use App\Models\Attempt;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CleanupAttemptsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'attempts:cleanup {--user= : Cleanup attempts only for a specific user ID}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up expired attempts (status: in_progress but time elapsed)';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('🔄 Starting cleanup of expired attempts...');

        $userId = $this->option('user');
        $count = 0;

        $query = Attempt::where('status', 'in_progress');

        if ($userId) {
            $query->where('user_id', $userId);
            $this->info("🔍 Filtering for user ID: {$userId}");
        }

        $attempts = $query->get();

        if ($attempts->isEmpty()) {
            $this->info('✅ No in-progress attempts found to clean up.');
            return Command::SUCCESS;
        }

        $bar = $this->output->createProgressBar($attempts->count());
        $bar->start();

        foreach ($attempts as $attempt) {
            $duration = $attempt->exam->duration;
            $startedAt = \Carbon\Carbon::parse($attempt->started_at);
            $expiredAt = $startedAt->addMinutes($duration);

            if (now()->greaterThan($expiredAt)) {
                $attempt->update(['status' => 'expired']);
                $count++;

                Log::info('Tentative expirée par commande', [
                    'attempt_id' => $attempt->id,
                    'user_id' => $attempt->user_id,
                    'exam_id' => $attempt->exam_id,
                    'started_at' => $attempt->started_at,
                    'duration' => $duration
                ]);
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine();

        $this->info("✅ Cleanup completed. {$count} attempt(s) expired.");

        if ($count === 0) {
            $this->info('✅ No attempts needed cleanup.');
        }

        return Command::SUCCESS;
    }
}