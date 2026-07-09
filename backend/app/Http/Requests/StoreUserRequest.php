<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'          => ['required', 'string', 'max:255'],
            'email'         => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password'      => ['required', 'string', 'min:6'],
            'role'          => ['required', 'in:student,teacher'],
            'department_id' => [
                Rule::requiredIf($this->role === 'student'), 
                'nullable', 
                'exists:departments,id'
            ],
            'level'         => [
                Rule::requiredIf($this->role === 'student'), 
                'nullable', 
                'in:bac+1,bac+2,bac+3,bac+4,bac+5'
            ],
        ];
    }
}