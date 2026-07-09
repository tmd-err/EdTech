<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'content'          => ['required', 'string'],
            'type'             => ['required', Rule::in(['mcq', 'true_false'])],
            'points'           => ['required', 'numeric', 'min:0.5'],
            'multiple_choices' => ['sometimes', 'boolean'],
        ];
    }
}
