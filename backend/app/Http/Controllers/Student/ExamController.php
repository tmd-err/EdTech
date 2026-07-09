<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\Attempt;
use App\Services\AttemptService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ExamController extends Controller
{
    protected AttemptService $attemptService;

    public function __construct(AttemptService $attemptService)
    {
        $this->attemptService = $attemptService;
    }

    /**
     * Nettoyer les tentatives expirées pour un utilisateur
     */
    private function cleanupExpiredAttempts($user): void
    {
        $attempts = Attempt::where('user_id', $user->id)
            ->where('status', 'in_progress')
            ->get();

        foreach ($attempts as $attempt) {
            $duration = $attempt->exam->duration; // en minutes
            $startedAt = \Carbon\Carbon::parse($attempt->started_at);
            $expiredAt = $startedAt->addMinutes($duration);

            if (now()->greaterThan($expiredAt)) {
                $attempt->update(['status' => 'expired']);
                Log::info('Tentative expirée automatiquement', [
                    'attempt_id' => $attempt->id,
                    'user_id' => $user->id,
                    'exam_id' => $attempt->exam_id
                ]);
            }
        }
    }

    /**
     * Liste des examens disponibles
     */
    public function available(Request $request): JsonResponse
    {
        $user = Auth::user();

        $this->cleanupExpiredAttempts($user);

        $exams = Exam::with(['subject', 'department'])
            ->where('status', 'published')
            ->where('department_id', $user->department_id)
            ->where('ends_at', '>=', now())
            ->get()
            ->filter(function ($exam) use ($user) {
                $hasSubmitted = $exam->attempts()
                    ->where('user_id', $user->id)
                    ->where('status', 'submitted')
                    ->exists();

                if ($hasSubmitted) {
                    return false;
                }

                $attemptsCount = $exam->attempts()
                    ->where('user_id', $user->id)
                    ->where('status', 'in_progress')
                    ->count();

                return $attemptsCount < $exam->max_attempts;
            })
            ->map(function ($exam) {
                return [
                    'id' => $exam->id,
                    'title' => $exam->title,
                    'level' => $exam->level,
                    'type' => $exam->type,
                    'duration' => $exam->duration,
                    'total_score' => $exam->total_score,
                    'passing_score' => $exam->passing_score,
                    'starts_at' => $exam->starts_at,
                    'ends_at' => $exam->ends_at,
                    'subject' => $exam->subject->name,
                    'department' => $exam->department->name,
                    'max_attempts' => $exam->max_attempts,
                    'questions_count' => $exam->questions()->count(),
                    'is_active' => now()->between($exam->starts_at, $exam->ends_at),
                    'is_future' => now()->lt($exam->starts_at),
                    'is_past' => now()->gt($exam->ends_at),
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => $exams,
        ]);
    }
    /**
     * Démarrer un examen
     */
    public function start(Request $request, Exam $exam): JsonResponse
    {
        $user = Auth::user();

        if ($exam->status !== 'published') {
            return response()->json(['message' => 'Cet examen n\'est pas publié.'], 403);
        }
        if (now()->lt($exam->starts_at) || now()->gt($exam->ends_at)) {
            return response()->json(['message' => 'Cet examen n\'est pas disponible actuellement.'], 403);
        }
        if ($user->department_id !== $exam->department_id) {
            return response()->json(['message' => 'Vous n\'êtes pas autorisé.'], 403);
        }
        if (!$user->is_active) {
            return response()->json(['message' => 'Compte désactivé.'], 403);
        }

        $inProgressAttempt = Attempt::where('user_id', $user->id)
            ->where('exam_id', $exam->id)
            ->where('status', 'in_progress')
            ->first();

        if ($inProgressAttempt) {
            return response()->json([
                'message' => 'Vous avez déjà une tentative en cours pour cet examen.',
                'attempt_id' => $inProgressAttempt->id,
            ], 200); 
        }

        $attemptsCount = Attempt::where('user_id', $user->id)
            ->where('exam_id', $exam->id)
            ->whereIn('status', ['in_progress', 'submitted'])
            ->count();

        if ($attemptsCount >= $exam->max_attempts) {
            return response()->json(['message' => 'Nombre maximal de tentatives atteint.'], 403);
        }

        try {
            $attempt = $this->attemptService->createAttempt($user, $exam);
            return response()->json([
                'message' => 'Examen démarré.',
                'attempt_id' => $attempt->id,
            ], 201);
        } catch (\Exception $e) {
            Log::error('Erreur démarrage examen', ['user' => $user->id, 'exam' => $exam->id, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Erreur lors du démarrage.'], 500);
        }
    }
}
