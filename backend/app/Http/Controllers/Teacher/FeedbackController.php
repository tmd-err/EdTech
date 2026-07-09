<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    /**
     * Display a listing of the feedbacks for the teacher's exams.
     */
    public function index(Request $request)
    {
        $teacherId = $request->user()->id;

        $feedbacks = Feedback::with(['user:id,name', 'exam:id,title,subject_id'])
            ->whereHas('exam', function ($query) use ($teacherId) {
                $query->where('created_by', $teacherId);
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($feedback) {
                return [
                    'id' => $feedback->id,
                    'student_name' => $feedback->user->name ?? 'Étudiant inconnu',
                    'exam_title' => $feedback->exam->title ?? 'Examen inconnu',
                    'rating' => $feedback->rating,
                    'comment' => $feedback->comment,
                    'created_at' => $feedback->created_at->format('Y-m-d H:i:s'),
                    'date_human' => $feedback->created_at->diffForHumans(),
                ];
            });

        return response()->json([
            'feedbacks' => $feedbacks
        ]);
    }
}
