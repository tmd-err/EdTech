<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Subject;
use Illuminate\Http\JsonResponse;

class ReferenceController extends Controller
{
    public function subjects(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data'   => Subject::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function departments(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data'   => Department::orderBy('name')->get(['id', 'name']),
        ]);
    }
}
