<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Attempt;
use App\Models\Feedback;
use Illuminate\Http\Request;

class ResultController extends Controller
{

    /**
     * Récupère la liste de tous les examens passés par l'étudiant
     */
    public function index(Request $request)
    {
        // On filtre avec l'ID de l'utilisateur connecté
        $attempts = Attempt::with('exam')
            ->where('user_id', $request->user()->id)
            ->where('status', 'submitted')
            ->orderBy('submitted_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $attempts
        ]);
    }



    public function show(Request $request, $id)
    {
        $attempt = Attempt::with(['exam.questions.choices', 'answers.question.choices'])->find($id);

        if (!$attempt) {
            return response()->json(['success' => false, 'message' => 'Attempt not found'], 404);
        }

        // On cherche le feedback
        $feedback = \App\Models\Feedback::where('user_id', $request->user()->id)
            ->where('exam_id', $attempt->exam_id)
            ->first();

        // On fusionne les données correctement en utilisant toArray()
        $data = $attempt->toArray();
        $data['feedback'] = $feedback;

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }
    /**
     * Enregistre le feedback d'un étudiant pour un examen
     */
    public function submitFeedback(Request $request, $attemptId)
    {

        $request->validate([
            'comment' => 'required|string|max:1000',
            'rating'  => 'required|integer|min:1|max:5',
        ]);

        $attempt = Attempt::find($attemptId);
        if (!$attempt) {
            return response()->json(['message' => 'Attempt not found.'], 404);
        }

        // 2. On crée ou met à jour le feedback (évite l'erreur unique)
        $feedback = Feedback::updateOrCreate(
            [
                'user_id' => $attempt->user_id,
                'exam_id' => $attempt->exam_id,
            ],
            [
                'comment' => $request->comment,
                'rating'  => $request->rating,
            ]
        );

        $message = $feedback->wasRecentlyCreated ? 'Your feedback has been submitted successfully!' : 'Your feedback has been updated successfully!';

        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $feedback
        ]);
    }
}
