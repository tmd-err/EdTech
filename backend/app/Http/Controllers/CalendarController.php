<?php

namespace App\Http\Controllers;

use App\Models\Exam;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class CalendarController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Exam::with(['subject:id,name', 'department:id,name'])
            ->whereNotNull('starts_at')
            ->whereNotNull('ends_at');

        if ($user->role === 'student') {
            $query->where('status', 'published')
                ->where('department_id', $user->department_id)
                ->where('level', $user->level);
        } elseif ($user->role === 'teacher') {
            $query->where('created_by', $user->id);
        }
        // Admin gets all exams

        $exams = $query->orderBy('starts_at', 'asc')->get()->map(function ($exam) {
            return [
                'id' => $exam->id,
                'title' => $exam->title,
                'subject' => $exam->subject->name ?? 'Matière',
                'department' => $exam->department->name ?? 'Global',
                'starts_at' => $exam->starts_at->toIso8601String(),
                'ends_at' => $exam->ends_at->toIso8601String(),
                'duration' => $exam->duration,
                'status' => $exam->status,
                'level' => $exam->level
            ];
        });

        return response()->json([
            'status' => 'success',
            'data' => $exams
        ]);
    }
}
