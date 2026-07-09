<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Exam;
use App\Models\Attempt;
use App\Models\Department;
use App\Models\Subject;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function index(Request $request)
    {
        // Fetch inputs for filters
        $deptId = $request->filled('department_id') ? $request->integer('department_id') : null;
        $studentName = $request->input('student_name');
        $level = $request->input('level');
        $isActive = $request->filled('is_active') ? $request->boolean('is_active') : null;
        $role = $request->input('role');

        // 1. Get total counts with dynamic filters
        $studentQuery = User::where('role', 'student');
        $teacherQuery = User::where('role', 'teacher');
        $examQuery = Exam::query();
        $attemptQuery = Attempt::query();

        // Apply filters to students
        if ($deptId) {
            $studentQuery->where('department_id', $deptId);
        }
        if ($level) {
            $studentQuery->where('level', $level);
        }
        if ($isActive !== null) {
            $studentQuery->where('is_active', $isActive);
        }
        if ($studentName) {
            $studentQuery->where('name', 'like', '%' . $studentName . '%');
        }

        // Apply filters to teachers
        if ($deptId) {
            $teacherQuery->where('department_id', $deptId);
        }
        if ($isActive !== null) {
            $teacherQuery->where('is_active', $isActive);
        }

        // Apply filters to exams
        if ($deptId) {
            $examQuery->where('department_id', $deptId);
        }
        if ($level) {
            $examQuery->where('level', $level);
        }

        // Apply filters to attempts
        if ($deptId || $level || $studentName || $isActive !== null) {
            $attemptQuery->whereHas('user', function ($q) use ($deptId, $level, $studentName, $isActive) {
                if ($deptId) {
                    $q->where('department_id', $deptId);
                }
                if ($level) {
                    $q->where('level', $level);
                }
                if ($isActive !== null) {
                    $q->where('is_active', $isActive);
                }
                if ($studentName) {
                    $q->where('name', 'like', '%' . $studentName . '%');
                }
            });
        }

        // Count totals
        $totalStudents = $studentQuery->count();
        $totalTeachers = $teacherQuery->count();
        $totalDepartments = Department::count();
        $totalSubjects = Subject::count();
        
        $activeExamsCount = $examQuery->whereIn('status', ['published', 'open'])
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>', now())
            ->count();
            
        $totalAttemptsCount = $attemptQuery->count();

        // 2. Department distribution (filtered)
        $departmentsDistribution = Department::withCount(['users as students_count' => function ($query) use ($level, $isActive, $studentName) {
            $query->where('role', 'student')
                ->when($level, fn ($q) => $q->where('level', $level))
                ->when($isActive !== null, fn ($q) => $q->where('is_active', $isActive))
                ->when($studentName, fn ($q) => $q->where('name', 'like', '%' . $studentName . '%'));
        }])->withCount(['exams' => function ($query) use ($level) {
            $query->when($level, fn ($q) => $q->where('level', $level));
        }])->get()->map(function ($dept) {
            return [
                'department' => $dept->name,
                'students_count' => $dept->students_count,
                'exams_count' => $dept->exams_count,
            ];
        });

        // 3. Exams split by Department (Passed, Failed, Absentee)
        $examsByDepartment = [];
        $depts = Department::all();
        foreach ($depts as $dept) {
            $studentCount = User::where('role', 'student')
                ->where('department_id', $dept->id)
                ->when($level, fn ($q) => $q->where('level', $level))
                ->when($isActive !== null, fn ($q) => $q->where('is_active', $isActive))
                ->when($studentName, fn ($q) => $q->where('name', 'like', '%' . $studentName . '%'))
                ->count();

            $exams = Exam::where('department_id', $dept->id)
                ->when($level, fn ($q) => $q->where('level', $level))
                ->get();
            
            $passed = 0;
            $failed = 0;
            $absent = 0;
            
            foreach ($exams as $exam) {
                // Get attempts
                $attempts = Attempt::where('exam_id', $exam->id)
                    ->where('status', 'submitted')
                    ->whereHas('user', function ($uq) use ($isActive, $studentName) {
                        if ($isActive !== null) {
                            $uq->where('is_active', $isActive);
                        }
                        if ($studentName) {
                            $uq->where('name', 'like', '%' . $studentName . '%');
                        }
                    })
                    ->get();

                $attemptedUserIds = [];
                foreach ($attempts as $attempt) {
                    $attemptedUserIds[] = $attempt->user_id;
                    if ($attempt->score >= $exam->passing_score) {
                        $passed++;
                    } else {
                        $failed++;
                    }
                }
                
                $uniqueAttemptedCount = count(array_unique($attemptedUserIds));
                $absent += max(0, $studentCount - $uniqueAttemptedCount);
            }
            
            $examsByDepartment[] = [
                'department' => $dept->name,
                'passed' => $passed,
                'failed' => $failed,
                'absent' => $absent,
            ];
        }

        // 4. Recent Activity logs (filtered)
        $recentUsers = User::orderBy('created_at', 'desc')
            ->when($deptId, fn ($q) => $q->where('department_id', $deptId))
            ->when($level, fn ($q) => $q->where('level', $level))
            ->when($isActive !== null, fn ($q) => $q->where('is_active', $isActive))
            ->when($studentName, fn ($q) => $q->where('name', 'like', '%' . $studentName . '%'))
            ->when($role, fn ($q) => $q->where('role', $role))
            ->take(5)->get()->map(function ($u) {
                return [
                    'id' => 'user_' . $u->id,
                    'type' => 'user_registered',
                    'description' => "Nouvel utilisateur: {$u->name} ({$u->role})",
                    'date' => $u->created_at->diffForHumans(),
                    'created_at_ts' => $u->created_at->timestamp,
                ];
            });

        $recentAttempts = Attempt::with(['user', 'exam'])->orderBy('created_at', 'desc')
            ->whereHas('user', function ($q) use ($deptId, $level, $studentName, $isActive) {
                if ($deptId) {
                    $q->where('department_id', $deptId);
                }
                if ($level) {
                    $q->where('level', $level);
                }
                if ($isActive !== null) {
                    $q->where('is_active', $isActive);
                }
                if ($studentName) {
                    $q->where('name', 'like', '%' . $studentName . '%');
                }
            })
            ->take(5)->get()->map(function ($a) {
                return [
                    'id' => 'attempt_' . $a->id,
                    'type' => 'exam_attempt',
                    'description' => ($a->user->name ?? 'Étudiant') . " a passé l'examen " . ($a->exam->title ?? 'Inconnu'),
                    'date' => $a->created_at->diffForHumans(),
                    'created_at_ts' => $a->created_at->timestamp,
                ];
            });

        $recentActivities = $recentUsers->concat($recentAttempts)->sortByDesc(function ($act) {
            return $act['created_at_ts'];
        })->take(5)->values()->all();

        return response()->json([
            'total_students' => $totalStudents,
            'total_teachers' => $totalTeachers,
            'total_departments' => $totalDepartments,
            'total_subjects' => $totalSubjects,
            'active_exams_count' => $activeExamsCount,
            'total_attempts_count' => $totalAttemptsCount,
            'departments_distribution' => $departmentsDistribution,
            'exams_by_department' => $examsByDepartment,
            'recent_activities' => $recentActivities,
        ]);
    }
}
