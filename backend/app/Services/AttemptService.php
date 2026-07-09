<?php

namespace App\Services;

use App\Models\Attempt;
use App\Models\Exam;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AttemptService
{
    public function createAttempt(User $user, Exam $exam): Attempt
    {
        return DB::transaction(function () use ($user, $exam) {
            $attempt = Attempt::create([
                'user_id' => $user->id,
                'exam_id' => $exam->id,
                'status' => 'in_progress',
                'started_at' => now(),
            ]);

            Log::info('Nouvelle tentative', ['attempt_id' => $attempt->id, 'user' => $user->id]);
            return $attempt;
        });
    }

    /**
     * Nettoyer les tentatives expirées pour un utilisateur spécifique
     */
    public function cleanupExpiredAttemptsForUser(User $user): int
    {
        $count = 0;

        $attempts = Attempt::where('user_id', $user->id)
            ->where('status', 'in_progress')
            ->get();

        foreach ($attempts as $attempt) {
            $duration = $attempt->exam->duration;
            $startedAt = \Carbon\Carbon::parse($attempt->started_at);
            $expiredAt = $startedAt->addMinutes($duration);

            if (now()->greaterThan($expiredAt)) {
                $attempt->update(['status' => 'expired']);
                $count++;
            }
        }

        if ($count > 0) {
            Log::info("Tentatives expirées nettoyées", ['user_id' => $user->id, 'count' => $count]);
        }

        return $count;
    }

    /**
     * Nettoyer toutes les tentatives expirées (pour cron)
     */
    public function cleanupAllExpiredAttempts(): int
    {
        $count = 0;

        $attempts = Attempt::where('status', 'in_progress')->get();

        foreach ($attempts as $attempt) {
            $duration = $attempt->exam->duration;
            $startedAt = \Carbon\Carbon::parse($attempt->started_at);
            $expiredAt = $startedAt->addMinutes($duration);

            if (now()->greaterThan($expiredAt)) {
                $attempt->update(['status' => 'expired']);
                $count++;
            }
        }

        if ($count > 0) {
            Log::info("Tentatives expirées nettoyées globalement", ['count' => $count]);
        }

        return $count;
    }

    /**
     * Récupérer une tentative en cours pour un examen
     */
    public function getInProgressAttempt(User $user, Exam $exam): ?Attempt
    {
        return Attempt::where('user_id', $user->id)
            ->where('exam_id', $exam->id)
            ->where('status', 'in_progress')
            ->first();
    }

    /**
     * Vérifier si l'utilisateur peut démarrer un examen
     */
    public function canStartExam(User $user, Exam $exam): bool
    {
        $inProgress = Attempt::where('user_id', $user->id)
            ->where('exam_id', $exam->id)
            ->where('status', 'in_progress')
            ->count();

        if ($inProgress > 0) {
            return false;
        }

        $totalAttempts = Attempt::where('user_id', $user->id)
            ->where('exam_id', $exam->id)
            ->whereIn('status', ['in_progress', 'submitted'])
            ->count();

        return $totalAttempts < $exam->max_attempts;
    }
}
