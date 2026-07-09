<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreQuestionRequest;
use App\Models\Exam;
use App\Models\Question;
use Illuminate\Http\JsonResponse;

class QuestionController extends Controller
{
    public function store(StoreQuestionRequest $request, Exam $exam): JsonResponse
    {
        $this->authorize('update', $exam);

        $question = $exam->questions()->create($request->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Question added.',
            'data'    => $question->load('choices'),
        ], 201);
    }

    public function update(StoreQuestionRequest $request, Exam $exam, Question $question): JsonResponse
    {
        $this->authorize('update', $exam);
        $this->ensureQuestionBelongsToExam($exam, $question);

        $question->update($request->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Question updated.',
            'data'    => $question->load('choices'),
        ]);
    }

    public function destroy(Exam $exam, Question $question): JsonResponse
    {
        $this->authorize('update', $exam);
        $this->ensureQuestionBelongsToExam($exam, $question);

        $question->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Question deleted.',
        ]);
    }

    private function ensureQuestionBelongsToExam(Exam $exam, Question $question): void
    {
        if ($question->exam_id !== $exam->id) {
            abort(404, 'Question not found for this exam.');
        }
    }
}
