<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Attempt;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\StudentResultsExport;
use Barryvdh\DomPDF\Facade\Pdf;

class ExportController extends Controller
{
    // 1. Exporter le relevé de notes global en EXCEL
    public function globalExcel(Request $request)
    {
        $user = $request->user();
        return Excel::download(new StudentResultsExport($user->id), 'releve_notes_' . $user->name . '.xlsx');
    }

    // 2. Exporter le relevé de notes global en PDF
    public function globalPdf(Request $request)
    {
        $user = $request->user();
        $attempts = Attempt::with('exam.subject')->where('user_id', $user->id)->get();

        // On charge une vue Blade (que nous créerons juste après) et on la convertit en PDF
        $pdf = Pdf::loadView('pdf.global_transcript', [
            'user' => $user,
            'attempts' => $attempts,
            'date' => now()->format('d/m/Y')
        ]);

        return $pdf->download('releve_notes_' . $user->name . '.pdf');
    }

    // 3. Exporter le rapport d'un examen spécifique en PDF
    public function attemptPdf(Request $request, $id)
    {
        $user = $request->user();
        
        
        $attempt = Attempt::with(['exam', 'answers.question.choices'])
            ->where('id', $id)
            ->where('user_id', $user->id)
            ->first();

        if (!$attempt) {
            return response()->json(['message' => 'Non autorisé ou introuvable'], 403);
        }

        $pdf = Pdf::loadView('pdf.attempt_report', [
            'user' => $user,
            'attempt' => $attempt,
            'date' => now()->format('d/m/Y')
        ]);

        return $pdf->download('rapport_examen_' . $attempt->exam->title . '.pdf');
    }
}