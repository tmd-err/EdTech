<?php

namespace App\Http\Resources\Student;

use Illuminate\Http\Resources\Json\JsonResource;

class QuestionResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'content' => $this->content,
            'type' => $this->type,
            'points' => $this->points,
            'multiple_choices' => (bool) $this->multiple_choices,
            'order' => $this->id,
            'choices' => ChoiceResource::collection($this->whenLoaded('choices')),
        ];
    }
}
