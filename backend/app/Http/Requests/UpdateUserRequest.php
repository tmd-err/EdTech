<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'          => ['sometimes', 'required', 'string', 'max:255'],
            'email'         => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($this->user->id)],
            'password'      => ['nullable', 'string', 'min:6'],
            'role'          => ['sometimes', 'required', Rule::in(['teacher', 'student'])],
            'department_id' => [
                Rule::requiredIf($this->input('role', $this->user->role) === 'student'),
                'nullable',
                'exists:departments,id'
            ],
            'level'         => [
                Rule::requiredIf($this->input('role', $this->user->role) === 'student'),
                'nullable',
                'in:bac+1,bac+2,bac+3,bac+4,bac+5'
            ],
        ];
    }
}