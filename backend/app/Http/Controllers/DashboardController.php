<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Exam;
use App\Models\Department;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function globalSearch(Request $request)
    {
        $query = $request->input('q');
        if (!$query || strlen($query) < 2) {
            return response()->json([
                'users' => [],
                'exams' => [],
                'departments' => [],
            ]);
        }

        $users = User::where('name', 'like', "%{$query}%")
            ->orWhere('email', 'like', "%{$query}%")
            ->take(5)
            ->get(['id', 'name', 'email', 'role']);

        $exams = Exam::where('title', 'like', "%{$query}%")
            ->take(5)
            ->get(['id', 'title', 'starts_at']);

        $departments = Department::where('name', 'like', "%{$query}%")
            ->take(5)
            ->get(['id', 'name']);

        return response()->json([
            'users' => $users,
            'exams' => $exams,
            'departments' => $departments,
        ]);
    }
}