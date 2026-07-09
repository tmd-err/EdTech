<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Teacher\StoreChoiceRequest;
use App\Models\Choice;
use App\Models\Question;
use Illuminate\Http\JsonResponse;

class ChoiceController extends Controller
{
    public function store(StoreChoiceRequest $request, Question $question): JsonResponse
    {
        $this->authorize('update', $question->exam);

        if ($request->boolean('is_correct') && !$question->multiple_choices) {
            $question->choices()->update(['is_correct' => false]);
        }

        $choice = $question->choices()->create($request->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Choice added.',
            'data'    => $choice,
        ], 201);
    }

    public function update(StoreChoiceRequest $request, Question $question, Choice $choice): JsonResponse
    {
        $this->authorize('update', $question->exam);
        $this->ensureChoiceBelongsToQuestion($question, $choice);

        if ($request->boolean('is_correct') && !$question->multiple_choices) {
            $question->choices()
                ->where('id', '!=', $choice->id)
                ->update(['is_correct' => false]);
        }

        $choice->update($request->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Choice updated.',
            'data'    => $choice,
        ]);
    }

    public function destroy(Question $question, Choice $choice): JsonResponse
    {
        $this->authorize('update', $question->exam);
        $this->ensureChoiceBelongsToQuestion($question, $choice);

        $choice->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Choice deleted.',
        ]);
    }

    private function ensureChoiceBelongsToQuestion(Question $question, Choice $choice): void
    {
        if ($choice->question_id !== $question->id) {
            abort(404, 'Choice not found for this question.');
        }
    }
}
