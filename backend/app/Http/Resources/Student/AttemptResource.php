<?php

namespace App\Http\Resources\Student;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Services\ExamTimerService;

class AttemptResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'exam_id' => $this->exam_id,
            'status' => $this->status,
            'score' => $this->score,
            'started_at' => $this->started_at,
            'submitted_at' => $this->submitted_at,
            'is_flagged' => false,
            'remaining_seconds' => app(ExamTimerService::class)->getRemainingSeconds($this->resource),
        ];
    }
}