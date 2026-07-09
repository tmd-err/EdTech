<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\Student\AttemptResource;
use App\Http\Resources\Student\QuestionResource;
use App\Models\Attempt;
use App\Models\Answer;
use App\Services\ExamTimerService;
use App\Services\ScoreCalculatorService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AttemptController extends Controller
{
    protected ExamTimerService $timerService;
    protected ScoreCalculatorService $scoreCalculator;

    public function __construct(ExamTimerService $timerService, ScoreCalculatorService $scoreCalculator)
    {
        $this->timerService = $timerService;
        $this->scoreCalculator = $scoreCalculator;
    }

    public function show(Attempt $attempt): JsonResponse
    {
        $this->authorize('view', $attempt);
        return response()->json(new AttemptResource($attempt));
    }

    public function questions(Attempt $attempt): JsonResponse
    {
        $this->authorize('view', $attempt);
        $questions = $attempt->exam->questions()
            ->with('choices')
            ->orderBy('id')
            ->get();
        return response()->json(QuestionResource::collection($questions));
    }

    public function storeAnswer(Request $request, Attempt $attempt): JsonResponse
    {
        $this->authorize('update', $attempt);

        $validated = $request->validate([
            'question_id' => 'required|exists:questions,id',
            'choice_id' => 'nullable|exists:choices,id',
            'content' => 'nullable|string',
        ]);

        $question = $attempt->exam->questions()->where('id', $validated['question_id'])->first();
        if (!$question) {
            return response()->json(['message' => 'Question invalide.'], 422);
        }
        if (isset($validated['choice_id'])) {
            $choice = $question->choices()->where('id', $validated['choice_id'])->first();
            if (!$choice) {
                return response()->json(['message' => 'Choix invalide.'], 422);
            }
        }

        $answer = Answer::updateOrCreate(
            ['attempt_id' => $attempt->id, 'question_id' => $validated['question_id']],
            ['choice_id' => $validated['choice_id'] ?? null, 'content' => $validated['content'] ?? null]
        );

        return response()->json(['message' => 'Réponse sauvegardée.', 'answer' => $answer]);
    }

    public function syncAnswers(Request $request, Attempt $attempt): JsonResponse
    {
        $this->authorize('update', $attempt);

        $validated = $request->validate([
            'answers' => 'required|array',
            'answers.*.question_id' => 'required|exists:questions,id',
            'answers.*.choice_id' => 'nullable|exists:choices,id',
            'answers.*.content' => 'nullable|string',
        ]);

        DB::beginTransaction();
        try {
            foreach ($validated['answers'] as $answerData) {
                $question = $attempt->exam->questions()->where('id', $answerData['question_id'])->first();
                if (!$question) throw new \Exception("Question invalide.");
                if (isset($answerData['choice_id'])) {
                    $choice = $question->choices()->where('id', $answerData['choice_id'])->first();
                    if (!$choice) throw new \Exception("Choix invalide.");
                }
                Answer::updateOrCreate(
                    ['attempt_id' => $attempt->id, 'question_id' => $answerData['question_id']],
                    ['choice_id' => $answerData['choice_id'] ?? null, 'content' => $answerData['content'] ?? null]
                );
            }
            DB::commit();
            return response()->json(['message' => 'Synchronisation réussie.']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    public function submit(Request $request, Attempt $attempt): JsonResponse
    {
        $this->authorize('update', $attempt);

        if ($attempt->status !== 'in_progress') {
            return response()->json(['message' => 'Déjà terminé.'], 422);
        }

        $remaining = $this->timerService->getRemainingSeconds($attempt);
        if ($remaining <= 0) {
            $attempt->update(['status' => 'expired']);
            return response()->json(['message' => 'Temps écoulé.'], 422);
        }

        $score = $this->scoreCalculator->calculateScore($attempt);
        $attempt->update([
            'status' => 'submitted',
            'score' => $score,
            'submitted_at' => now(),
        ]);

        $total = $attempt->exam->questions()->sum('points');
        return response()->json([
            'message' => 'Soumis avec succès.',
            'score' => $score,
            'total_points' => $total,
        ]);
    }
}
