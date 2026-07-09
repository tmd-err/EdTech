<?php

namespace App\Services;

use App\Models\Attempt;
use Illuminate\Support\Facades\Log;

class ScoreCalculatorService
{
    public function calculateScore(Attempt $attempt): float
    {
        $score = 0;

        $questions = $attempt->exam->questions()
            ->with(['choices', 'answers' => function ($query) use ($attempt) {
                $query->where('attempt_id', $attempt->id);
            }])
            ->get();

        foreach ($questions as $question) {
            if ($question->type === 'open') {
                continue;
            }

            $answer = $question->answers->first();
            if (!$answer) {
                continue;
            }

            $correctChoices = $question->choices->where('is_correct', true)->pluck('id')->toArray();
            $incorrectChoices = $question->choices->where('is_correct', false)->pluck('id')->toArray();

            $selectedIds = [];
            if ($answer->choice_id) {
                $selectedIds[] = $answer->choice_id;
            }

            $isCorrect = false;
            if ($question->multiple_choices) {
                if (empty(array_diff($correctChoices, $selectedIds)) && empty(array_intersect($incorrectChoices, $selectedIds))) {
                    $isCorrect = true;
                }
            } else {
                if (in_array($answer->choice_id, $correctChoices)) {
                    $isCorrect = true;
                }
            }

            if ($isCorrect) {
                $score += $question->points;
            }
        }

        return $score;
    }
}
