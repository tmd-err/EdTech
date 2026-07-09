<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreExamRequest;
use App\Http\Requests\Teacher\UpdateExamRequest;
use App\Models\Exam;
use Illuminate\Http\JsonResponse;

class ExamController extends Controller
{
    public function index(): JsonResponse
    {
        $exams = Exam::where('created_by', auth()->id())
            ->with(['subject:id,name', 'department:id,name'])
            ->withCount('questions')
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $exams,
        ]);
    }

    public function store(StoreExamRequest $request): JsonResponse
    {
        $exam = Exam::create([
            ...$request->validated(),
            'status'     => 'draft',
            'created_by' => auth()->id(),
        ]);

        $exam->load(['subject:id,name', 'department:id,name']);

        return response()->json([
            'status'  => 'success',
            'message' => 'Exam created.',
            'data'    => $exam,
        ], 201);
    }

    public function show(Exam $exam): JsonResponse
    {
        $this->authorize('view', $exam);

        $exam->load([
            'subject:id,name',
            'department:id,name',
            'questions.choices',
        ]);

        return response()->json([
            'status' => 'success',
            'data'   => $exam,
        ]);
    }

    public function update(UpdateExamRequest $request, Exam $exam): JsonResponse
    {
        $this->authorize('update', $exam);

        $exam->update($request->validated());
        $exam->load(['subject:id,name', 'department:id,name']);

        return response()->json([
            'status'  => 'success',
            'message' => 'Exam updated.',
            'data'    => $exam,
        ]);
    }

    public function destroy(Exam $exam): JsonResponse
    {
        $this->authorize('delete', $exam);

        $exam->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Exam deleted.',
        ]);
    }

    public function togglePublish(Exam $exam): JsonResponse
    {
        $this->authorize('publish', $exam);

        $newStatus = $exam->status === 'draft' ? 'published' : 'draft';

        if ($exam->questions()->count() === 0) {
            return response()->json([
                'message' => 'Cannot publish an exam without questions.',
            ], 422);
        }

        $exam->update(['status' => $newStatus]);

        if ($newStatus === 'published') {
            $exam->load('subject');
            $query = \App\Models\User::where('role', 'student')->where('is_active', true);
            if ($exam->department_id) {
                $query->where('department_id', $exam->department_id);
            }
            if ($exam->level) {
                $query->where('level', $exam->level);
            }
            $students = $query->get();
            if ($students->isNotEmpty()) {
                \Illuminate\Support\Facades\Notification::send($students, new \App\Notifications\NewExamNotification($exam));
                foreach ($students as $student) {
                    try {
                        broadcast(new \App\Events\NewExamPublishedEvent($exam, $student->id));
                    } catch (\Exception $e) {
                        \Illuminate\Support\Facades\Log::error('Broadcast failed: ' . $e->getMessage());
                    }
                }
            }
        }

        return response()->json([
            'status'  => 'success',
            'message' => $newStatus === 'published' ? 'Exam published.' : 'Exam unpublished.',
            'data'    => [
                'status' => $exam->status,
            ],
        ]);
    }

    public function analytics(Exam $exam): JsonResponse
    {
        $this->authorize('view', $exam);

        $exam->load(['subject:id,name', 'department:id,name']);

        // 1. Global statistics
        $attempts = $exam->attempts()->where('status', 'submitted')->get();
        $totalAttempts = $attempts->count();
        $averageScore = $attempts->avg('score') ?? 0;
        $maxScore = $attempts->max('score') ?? 0;
        $minScore = $attempts->min('score') ?? 0;

        $passingScore = $exam->passing_score;
        $totalScore = $exam->total_score;

        $passedCount = 0;
        $distribution = [
            'insufficient' => 0, // < 50% of passing score
            'failed' => 0,       // >= 50% of passing score and < passing score
            'passed' => 0,       // >= passing score and < 80% of total score
            'excellent' => 0,    // >= 80% of total score
        ];

        foreach ($attempts as $attempt) {
            $score = $attempt->score;
            if ($score >= $passingScore) {
                $passedCount++;
            }

            if ($score < ($passingScore / 2)) {
                $distribution['insufficient']++;
            } elseif ($score < $passingScore) {
                $distribution['failed']++;
            } elseif ($score < ($totalScore * 0.8)) {
                $distribution['passed']++;
            } else {
                $distribution['excellent']++;
            }
        }

        $successRate = $totalAttempts > 0 ? round(($passedCount / $totalAttempts) * 100, 1) : 0;

        // 2. Question-by-question performance & frequent errors analysis
        $questionsData = [];
        $frequentErrors = [];
        
        $questions = $exam->questions()->with(['choices', 'answers.choice'])->get();

        foreach ($questions as $question) {
            $totalAnswers = $question->answers->count();
            $correctAnswers = 0;
            $choiceCounts = [];

            // Initialize counts for choices
            foreach ($question->choices as $choice) {
                $choiceCounts[$choice->id] = [
                    'id' => $choice->id,
                    'content' => $choice->content,
                    'is_correct' => $choice->is_correct,
                    'count' => 0,
                ];
            }

            foreach ($question->answers as $answer) {
                if ($answer->choice) {
                    if ($answer->choice->is_correct) {
                        $correctAnswers++;
                    }
                    if (isset($choiceCounts[$answer->choice_id])) {
                        $choiceCounts[$answer->choice_id]['count']++;
                    }
                }
            }

            $correctRate = $totalAnswers > 0 ? round(($correctAnswers / $totalAnswers) * 100, 1) : 0;

            $questionsData[] = [
                'id' => $question->id,
                'content' => $question->content,
                'total_answers' => $totalAnswers,
                'correct_answers' => $correctAnswers,
                'correct_rate' => $correctRate,
                'incorrect_rate' => $totalAnswers > 0 ? round(100 - $correctRate, 1) : 0,
                'choices' => array_values($choiceCounts),
            ];

            // Frequent error (most selected incorrect choice)
            $incorrectChoices = array_filter($choiceCounts, function ($c) {
                return !$c['is_correct'];
            });

            if (!empty($incorrectChoices)) {
                usort($incorrectChoices, function ($a, $b) {
                    return $b['count'] <=> $a['count'];
                });

                $topWrongChoice = $incorrectChoices[0];
                if ($topWrongChoice['count'] > 0) {
                    $frequentErrors[] = [
                        'question_id' => $question->id,
                        'question_content' => $question->content,
                        'wrong_choice_content' => $topWrongChoice['content'],
                        'selections_count' => $topWrongChoice['count'],
                        'error_rate' => $totalAnswers > 0 ? round(($topWrongChoice['count'] / $totalAnswers) * 100, 1) : 0,
                    ];
                }
            }
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'exam' => [
                    'id' => $exam->id,
                    'title' => $exam->title,
                    'subject' => $exam->subject->name ?? '',
                    'department' => $exam->department->name ?? '',
                    'total_score' => $totalScore,
                    'passing_score' => $passingScore,
                    'status' => $exam->status,
                ],
                'global_results' => [
                    'total_attempts' => $totalAttempts,
                    'average_score' => round($averageScore, 2),
                    'max_score' => $maxScore,
                    'min_score' => $minScore,
                    'success_rate' => $successRate,
                    'distribution' => $distribution,
                ],
                'questions_performance' => $questionsData,
                'frequent_errors' => $frequentErrors,
            ],
        ]);
    }
}
