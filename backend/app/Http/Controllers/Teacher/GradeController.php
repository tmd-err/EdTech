<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Attempt;
use App\Models\Exam;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GradeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Attempt::query()
            ->whereHas('exam', fn ($q) => $q->where('created_by', auth()->id()))
            ->with([
                'user:id,name,email',
                'exam:id,title,passing_score,total_score,subject_id',
                'exam.subject:id,name',
            ]);

        if ($request->filled('exam_id')) {
            $query->where('exam_id', $request->integer('exam_id'));
        }

        if ($request->filled('status') && in_array($request->status, ['in_progress', 'submitted', 'expired'], true)) {
            $query->where('status', $request->status);
        }

        $attempts = $query
            ->orderByDesc('submitted_at')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $attempts,
        ]);
    }

    public function show(Attempt $attempt): JsonResponse
    {
        $attempt->load([
            'user:id,name,email',
            'exam:id,title,passing_score,total_score,created_by',
            'exam.subject:id,name',
            'answers.question:id,content,points,type',
            'answers.choice:id,content,is_correct',
        ]);

        $this->authorize('view', $attempt->exam);

        return response()->json([
            'status' => 'success',
            'data'   => $attempt,
        ]);
    }

    public function byExam(Request $request, Exam $exam): JsonResponse
    {
        $this->authorize('view', $exam);

        $query = $exam->attempts()
            ->with('user:id,name,email');

        if ($request->filled('status') && in_array($request->status, ['in_progress', 'submitted', 'expired'], true)) {
            $query->where('status', $request->status);
        }

        $attempts = $query
            ->orderByDesc('submitted_at')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $attempts,
            'exam'   => $exam->only(['id', 'title', 'passing_score', 'total_score']),
        ]);
    }
}
