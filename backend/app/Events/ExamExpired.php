<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ExamExpired implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public function __construct(public int $examId)
    {
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('exams'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'ExamExpired';
    }

    public function broadcastWith(): array
    {
        return [
            'examId' => $this->examId,
        ];
    }
}
