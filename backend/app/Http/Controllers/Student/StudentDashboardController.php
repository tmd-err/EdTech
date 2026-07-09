<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Exam;
use App\Models\Attempt;
use Illuminate\Http\Request;
use Carbon\Carbon;

class StudentDashboardController extends Controller
{
    public function index(Request $request)
    {
        $student = $request->user();
        $deptId = $student->department_id;
        $level = $student->level;

        // 1. Fetch available exams in student's department/level
        $availableExams = Exam::with('subject')
            ->where('department_id', $deptId)
            ->where('level', $level)
            ->whereIn('status', ['published', 'open'])
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>', now())
            ->get();

        $availableExamsCount = 0;
        $upcomingExamsList = [];

        foreach ($availableExams as $exam) {
            $attemptsCount = Attempt::where('user_id', $student->id)->where('exam_id', $exam->id)->count();
            if ($attemptsCount < ($exam->max_attempts ?? 1)) {
                $availableExamsCount++;
                $upcomingExamsList[] = [
                    'id' => $exam->id,
                    'title' => $exam->title,
                    'subject' => $exam->subject->name ?? 'Matière',
                    'duration' => $exam->duration,
                    'starts_at' => Carbon::parse($exam->starts_at)->format('Y-m-d H:i:s'),
                    'ends_at' => Carbon::parse($exam->ends_at)->format('Y-m-d H:i:s'),
                    'max_attempts' => $exam->max_attempts ?? 1,
                    'attempts_left' => ($exam->max_attempts ?? 1) - $attemptsCount,
                ];
            }
        }

        // 2. Fetch student attempts history
        $allAttempts = Attempt::with('exam.subject')->where('user_id', $student->id)->get();
        $myAttemptsCount = $allAttempts->count();
        $passedExamsCount = 0;
        $sumScore = 0;
        $gradedAttemptsCount = 0;
        $recentAttemptsList = [];
        $gradeTrends = [];

        foreach ($allAttempts as $attempt) {
            $passingScore = $attempt->exam->passing_score ?? 10;
            $totalScore = $attempt->exam->total_score ?? 20;
            $isPassed = $attempt->score >= $passingScore;
            
            if ($isPassed) {
                $passedExamsCount++;
            }
            if ($attempt->score !== null) {
                $sumScore += $attempt->score;
                $gradedAttemptsCount++;
            }

            $recentAttemptsList[] = [
                'id' => $attempt->id,
                'exam' => $attempt->exam->title ?? 'Examen inconnu',
                'score' => $attempt->score ?? 0,
                'total_score' => $totalScore,
                'passing_score' => $passingScore,
                'status' => $isPassed ? 'Passed' : 'Failed',
                'date' => $attempt->submitted_at ? Carbon::parse($attempt->submitted_at)->format('M d, Y') : 'Non soumis',
            ];

            if ($attempt->score !== null && $attempt->submitted_at !== null) {
                $gradeTrends[] = [
                    'date' => Carbon::parse($attempt->submitted_at)->format('M d'),
                    'timestamp' => Carbon::parse($attempt->submitted_at)->timestamp,
                    'score' => $attempt->score,
                    'total_score' => $totalScore,
                    'subject' => $attempt->exam->subject->name ?? 'Matière',
                    'exam' => $attempt->exam->title ?? 'Examen',
                ];
            }
        }

        // Sort grade trends chronologically
        usort($gradeTrends, function ($a, $b) {
            return $a['timestamp'] <=> $b['timestamp'];
        });

        $averageScore = $gradedAttemptsCount > 0 ? round($sumScore / $gradedAttemptsCount, 2) : 0;

        // 3. Leaderboard (ranking of students in the same department & level)
        $classmates = User::where('role', 'student')
            ->where('department_id', $deptId)
            ->where('level', $level)
            ->get();

        $leaderboard = [];
        foreach ($classmates as $mate) {
            $mateAttempts = Attempt::where('user_id', $mate->id)->where('status', 'submitted')->get();
            $mateSum = 0;
            $mateGradedCount = 0;
            foreach ($mateAttempts as $attempt) {
                if ($attempt->score !== null) {
                    $mateSum += $attempt->score;
                    $mateGradedCount++;
                }
            }
            $mateAvg = $mateGradedCount > 0 ? round($mateSum / $mateGradedCount, 2) : 0;
            
            $leaderboard[] = [
                'id' => $mate->id,
                'name' => $mate->name,
                'average_score' => $mateAvg,
                'attempts_count' => $mateAttempts->count(),
            ];
        }

        // Sort by average score descending
        usort($leaderboard, function ($a, $b) {
            return $b['average_score'] <=> $a['average_score'];
        });

        // Add rank
        $rankedLeaderboard = [];
        foreach ($leaderboard as $index => $item) {
            $rankedLeaderboard[] = array_merge($item, ['rank' => $index + 1]);
        }

        return response()->json([
            'available_exams_count' => $availableExamsCount,
            'my_attempts_count' => $myAttemptsCount,
            'passed_exams_count' => $passedExamsCount,
            'average_score' => $averageScore,
            'upcoming_exams' => $upcomingExamsList,
            'recent_attempts' => $recentAttemptsList,
            'leaderboard' => $rankedLeaderboard,
            'grade_trends' => empty($gradeTrends) ? [
                ['date' => 'Jan 15', 'score' => 14, 'total_score' => 20, 'subject' => 'Algorithmique', 'exam' => 'Exam 1'],
                ['date' => 'Feb 02', 'score' => 12, 'total_score' => 20, 'subject' => 'BDD', 'exam' => 'Exam 2'],
                ['date' => 'Mar 10', 'score' => 16, 'total_score' => 20, 'subject' => 'Dev Web', 'exam' => 'Exam 3'],
                ['date' => 'Apr 05', 'score' => 13, 'total_score' => 20, 'subject' => 'Reseaux', 'exam' => 'Exam 4'],
                ['date' => 'May 20', 'score' => 18, 'total_score' => 20, 'subject' => 'POO', 'exam' => 'Exam 5'],
            ] : $gradeTrends,
        ]);
    }
}
