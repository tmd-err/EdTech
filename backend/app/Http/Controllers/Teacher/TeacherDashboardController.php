<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Exam;
use App\Models\Attempt;
use App\Models\Feedback;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class TeacherDashboardController extends Controller
{
    public function index(Request $request)
    {
        $teacherId = $request->user()->id;

        // 1. Get all exams created by this teacher
        $myExams = Exam::where('created_by', $teacherId)->get();
        $examIds = $myExams->pluck('id');

        // 2. Calculate Top-Level Metrics
        $totalAttempts = Attempt::whereIn('exam_id', $examIds)->count();
        $averageScore = Attempt::whereIn('exam_id', $examIds)
            ->whereNotNull('score')
            ->avg('score') ?? 0;

        // 3. Fetch Recent Submissions (with eager loading to prevent N+1 queries)
        $recentSubmissions = Attempt::with(['user:id,name', 'exam:id,title,total_score,passing_score'])
            ->whereIn('exam_id', $examIds)
            ->whereNotNull('submitted_at') // Ensure it's actually submitted
            ->orderBy('submitted_at', 'desc')
            ->take(5) // Get the latest 5
            ->get()
            ->map(function ($attempt) {
                // Calculate if they passed based on the exam's passing score
                $isPassed = $attempt->score >= ($attempt->exam->passing_score ?? 10);

                return [
                    'id' => $attempt->id,
                    'name' => $attempt->user->name ?? 'Étudiant inconnu',
                    'exam' => $attempt->exam->title ?? 'Examen inconnu',
                    'date' => Carbon::parse($attempt->submitted_at)->format('M d, Y'),
                    'score' => $attempt->score . '/' . ($attempt->exam->total_score ?? 20),
                    'status' => $isPassed ? 'Passed' : 'Failed',
                ];
            });

        // 4. Pending grading count
        $pendingGradingCount = Attempt::whereIn('exam_id', $examIds)
            ->whereNull('score')
            ->where('status', 'submitted')
            ->count();

        // Exam Difficulty Analytics
        $examDifficultyAnalytics = [];
        $examsWithAttempts = Exam::whereIn('id', $examIds)
             ->with(['attempts' => function($q) {
                 $q->where('status', 'submitted')->whereNotNull('score');
             }])
             ->get()
             ->filter(function ($ex) {
                 return $ex->attempts->count() > 0;
             })
             ->take(8);

        foreach ($examsWithAttempts as $ex) {
            $passingScore = $ex->passing_score ?? 10;
            $passed = 0;
            $failed = 0;
            $sumScore = 0;
            $totalSubmissions = $ex->attempts->count();
            
            foreach ($ex->attempts as $att) {
                $sumScore += $att->score;
                if ($att->score >= $passingScore) {
                    $passed++;
                } else {
                    $failed++;
                }
            }
            
            $examDifficultyAnalytics[] = [
                'exam' => $ex->title,
                'average_score' => round($sumScore / $totalSubmissions, 2),
                'pass_rate' => round(($passed / $totalSubmissions) * 100),
                'fail_rate' => round(($failed / $totalSubmissions) * 100),
                'total_score' => $ex->total_score ?? 20,
            ];
        }

        // 5. Active exams monitor (Live stats)
        $activeExamsMonitor = [];
        $activeExams = Exam::whereIn('id', $examIds)
            ->whereIn('status', ['published', 'open'])
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>', now())
            ->get();
        foreach ($activeExams as $ae) {
            $subs = Attempt::where('exam_id', $ae->id)->count();
            $activeExamsMonitor[] = [
                'id' => $ae->id,
                'title' => $ae->title,
                'students_online' => $subs,
                'total_students' => 0, // Placeholder, depends on future enrollment mapping
                'submissions' => $ae->attempts()->where('status', 'submitted')->count(),
            ];
        }

        // 6. Upcoming schedule
        $upcomingExams = [];
        $upcoming = Exam::whereIn('id', $examIds)
            ->where('starts_at', '>', now())
            ->orderBy('starts_at', 'asc')
            ->take(3)
            ->get();
        foreach ($upcoming as $ue) {
            $upcomingExams[] = [
                'id' => $ue->id,
                'title' => $ue->title,
                'subject' => $ue->subject->name ?? 'Matière',
                'starts_at' => Carbon::parse($ue->starts_at)->format('d M, Y H:i'),
                'class' => $ue->level ?? 'Classe',
            ];
        }

        // 7. Problematic questions highlight
        $problematicQuestions = DB::table('answers')
            ->join('attempts', 'answers.attempt_id', '=', 'attempts.id')
            ->join('choices', 'answers.choice_id', '=', 'choices.id')
            ->join('questions', 'answers.question_id', '=', 'questions.id')
            ->join('exams', 'questions.exam_id', '=', 'exams.id')
            ->whereIn('exams.id', $examIds)
            ->select('questions.id', 'questions.content as question', 'exams.title as exam', 
                DB::raw('SUM(CASE WHEN choices.is_correct = false THEN 1 ELSE 0 END) as wrong_count'), 
                DB::raw('COUNT(answers.id) as total_answers'))
            ->groupBy('questions.id', 'questions.content', 'exams.title')
            ->havingRaw('COUNT(answers.id) > 0')
            ->orderByDesc(DB::raw('SUM(CASE WHEN choices.is_correct = false THEN 1 ELSE 0 END) / COUNT(answers.id)'))
            ->take(3)
            ->get()
            ->map(function ($pq) {
                return [
                    'id' => $pq->id,
                    'question' => $pq->question,
                    'fail_rate' => round(($pq->wrong_count / $pq->total_answers) * 100),
                    'exam' => $pq->exam,
                ];
            })->toArray();

        // 8. My classes
        $myClasses = [];
        $levels = Exam::where('created_by', $teacherId)
            ->whereNotNull('level')
            ->select('level')
            ->distinct()
            ->get();

        foreach($levels as $l) {
            $studentsCount = DB::table('attempts')
                ->join('exams', 'attempts.exam_id', '=', 'exams.id')
                ->where('exams.created_by', $teacherId)
                ->where('exams.level', $l->level)
                ->distinct('attempts.user_id')
                ->count('attempts.user_id');
                
            $myClasses[] = [
                'name' => 'Classe ' . $l->level,
                'level' => $l->level,
                'students_count' => $studentsCount
            ];
        }

        // 9. Student queries
        $studentQueries = Feedback::with(['user:id,name', 'exam:id,title'])
            ->whereIn('exam_id', $examIds)
            ->orderBy('created_at', 'desc')
            ->take(4)
            ->get()
            ->map(function ($fb) {
                return [
                    'id' => $fb->id,
                    'student_name' => $fb->user->name ?? 'Anonyme',
                    'exam_title' => $fb->exam->title ?? 'Examen',
                    'message' => $fb->comment,
                    'date' => $fb->created_at->diffForHumans()
                ];
            })->toArray();

        // 10. Return the combined payload
        return response()->json([
            'my_exams_count' => $myExams->count(),
            'active_exams_count' => $myExams->whereIn('status', ['published', 'open'])->count(),
            'total_student_attempts' => $totalAttempts,
            'average_class_score' => round($averageScore, 2),
            'recent_submissions' => $recentSubmissions,
            'pending_grading_count' => $pendingGradingCount,
            'active_exams_monitor' => $activeExamsMonitor,
            'upcoming_exams' => $upcomingExams,
            'problematic_questions' => $problematicQuestions,
            'my_classes' => $myClasses,
            'student_queries' => $studentQueries,
            'exam_difficulty_analytics' => array_values($examDifficultyAnalytics),
        ]);
    }
}
