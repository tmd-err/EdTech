<?php

namespace App\Http\Requests\Teacher;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreExamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'          => ['required', 'string', 'max:255'],
            'level'          => ['required', Rule::in(['bac+1', 'bac+2', 'bac+3', 'bac+4', 'bac+5'])],
            'duration'       => ['required', 'integer', 'min:5', 'max:300'],
            'total_score'    => ['required', 'numeric', 'min:0'],
            'passing_score'  => ['required', 'numeric', 'min:0', 'lte:total_score'],
            'max_attempts'   => ['required', 'integer', 'min:1', 'max:10'],
            'starts_at'      => ['required', 'date', 'after:now'],
            'ends_at'        => ['required', 'date', 'after:starts_at'],
            'type'           => ['required', Rule::in(['normal', 'rattrapage'])],
            'subject_id'     => ['required', 'exists:subjects,id'],
            'department_id'  => ['required', 'exists:departments,id'],
        ];
    }
}
