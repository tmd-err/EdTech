<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateExamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'          => ['sometimes', 'required', 'string', 'max:255'],
            'level'          => ['sometimes', 'required', Rule::in(['bac+1', 'bac+2', 'bac+3', 'bac+4', 'bac+5'])],
            'duration'       => ['sometimes', 'required', 'integer', 'min:5', 'max:300'],
            'total_score'    => ['sometimes', 'required', 'numeric', 'min:0'],
            'passing_score'  => ['sometimes', 'required', 'numeric', 'min:0'],
            'max_attempts'   => ['sometimes', 'required', 'integer', 'min:1', 'max:10'],
            'starts_at'      => ['sometimes', 'required', 'date'],
            'ends_at'        => ['sometimes', 'required', 'date', 'after:starts_at'],
            'type'           => ['sometimes', 'required', Rule::in(['normal', 'rattrapage'])],
            'subject_id'     => ['sometimes', 'required', 'exists:subjects,id'],
            'department_id'  => ['sometimes', 'required', 'exists:departments,id'],
        ];
    }
}
