<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NewExamPublishedEvent implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public $exam;
    public $userId;

    public function __construct($exam, $userId)
    {
        $this->exam = $exam;
        $this->userId = $userId;
    }

    public function broadcastOn()
    {
        return new Channel('user.' . $this->userId);
    }

    public function broadcastAs()
    {
        return 'NewExamNotification';
    }

    public function broadcastWith()
    {
        return [
            'exam_id' => $this->exam->id,
            'title' => $this->exam->title,
            'subject' => $this->exam->subject->name ?? 'Subject',
        ];
    }
}
