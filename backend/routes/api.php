<?php

use App\Http\Controllers\Admin\DepartmentController;
use App\Http\Controllers\Admin\SubjectController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Student\ExamController as StudentExamController;
use App\Http\Controllers\Student\ResultController;
use App\Http\Controllers\Student\ExportController;
use App\Http\Controllers\Teacher\ChoiceController;
use App\Http\Controllers\Teacher\ExamController;
use App\Http\Controllers\Teacher\GradeController;
use App\Http\Controllers\Teacher\QuestionController;
use App\Http\Controllers\Teacher\ReferenceController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AIController;
use App\Http\Controllers\Student\AttemptController;

Route::get('/hi', function () {
  return response()->json([
    'message' => 'hi everybody'
  ]);
});

Route::post('/login', [AuthController::class, 'login'])->name('login');

Route::middleware('auth:sanctum')->group(function () {

  // Dashboard routes
  Route::get('/dashboard/admin', [\App\Http\Controllers\Admin\AdminDashboardController::class, 'index']);
  Route::get('/dashboard/teacher', [\App\Http\Controllers\Teacher\TeacherDashboardController::class, 'index']);
  Route::get('/dashboard/student', [\App\Http\Controllers\Student\StudentDashboardController::class, 'index']);
  Route::get('/global/search', [DashboardController::class, 'globalSearch']);

  // Profile routes
  Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
  Route::get('/profile', [ProfileController::class, 'show']);
  Route::put('/profile/details', [ProfileController::class, 'updateDetails']);
  Route::put('/profile/password', [ProfileController::class, 'updatePassword']);

  // User info
  Route::get('/user', function (Request $request) {
    return $request->user();
  });

  // Calendar
  Route::get('/calendar/exams', [\App\Http\Controllers\CalendarController::class, 'index']);

  // Admin routes
  Route::middleware('role:admin')->prefix('admin')->group(function () {
    Route::get('/dashboard', function () {
      return response()->json(['message' => 'Welcome Admin! You can manage teachers, students, and global stats here.']);
    });

    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus']);
    Route::apiResource('departments', DepartmentController::class);
    Route::apiResource('subjects', SubjectController::class);
  });

  // Teacher routes
  Route::middleware('role:teacher')->prefix('teacher')->group(function () {
    Route::get('/dashboard', function () {
      return response()->json(['message' => 'Welcome Teacher! You can build quizzes and grade open questions here.']);
    });

    Route::get('/subjects', [ReferenceController::class, 'subjects']);
    Route::get('/departments', [ReferenceController::class, 'departments']);

    Route::get('/exams', [ExamController::class, 'index']);
    Route::post('/exams', [ExamController::class, 'store']);
    Route::get('/exams/{exam}/grades', [GradeController::class, 'byExam']);
    Route::get('/exams/{exam}/analytics', [ExamController::class, 'analytics']);
    Route::get('/exams/{exam}', [ExamController::class, 'show']);
    Route::put('/exams/{exam}', [ExamController::class, 'update']);
    Route::delete('/exams/{exam}', [ExamController::class, 'destroy']);
    Route::patch('/exams/{exam}/publish', [ExamController::class, 'togglePublish']);
    Route::post('/exams/{exam}/publish', [ExamController::class, 'togglePublish']);
    Route::post('/exams/{exam}/ai-generate-questions', [AIController::class, 'generateQuestions']);

    Route::post('/exams/{exam}/questions', [QuestionController::class, 'store']);
    Route::put('/exams/{exam}/questions/{question}', [QuestionController::class, 'update']);
    Route::delete('/exams/{exam}/questions/{question}', [QuestionController::class, 'destroy']);

    Route::post('/questions/{question}/choices', [ChoiceController::class, 'store']);
    Route::put('/questions/{question}/choices/{choice}', [ChoiceController::class, 'update']);
    Route::delete('/questions/{question}/choices/{choice}', [ChoiceController::class, 'destroy']);

    Route::get('/grades', [GradeController::class, 'index']);
    Route::get('/grades/{attempt}', [GradeController::class, 'show']);
    Route::get('/feedbacks', [\App\Http\Controllers\Teacher\FeedbackController::class, 'index']);
  });



  // Le reste des routes étudiantes garde le préfixe "student" (/api/student/...)
  Route::middleware('role:student')->prefix('student')->group(function () {

    // Examens
    Route::get('/exams', [StudentExamController::class, 'index']);
    Route::post('/exams/{exam}/submit', [StudentExamController::class, 'submit']);
    Route::get('/exams/available', [StudentExamController::class, 'available']);
    Route::post('/exams/{exam}/start', [StudentExamController::class, 'start']);

    // Tentatives
    Route::prefix('/attempts')->group(function () {
      Route::get('/{attempt}', [AttemptController::class, 'show']);
      Route::get('/{attempt}/questions', [AttemptController::class, 'questions']);
      Route::post('/{attempt}/answers', [AttemptController::class, 'storeAnswer']);
      Route::post('/{attempt}/sync', [AttemptController::class, 'syncAnswers']);
      Route::post('/{attempt}/submit', [AttemptController::class, 'submit']);
    });

    // Résultats et Feedbacks
    Route::get('/attempts', [ResultController::class, 'index']);
    Route::get('/attempts/{id}/results', [ResultController::class, 'show']);
    Route::post('/attempts/{id}/feedback', [ResultController::class, 'submitFeedback']);
    Route::post('/attempts/{attempt}/ai-feedback/{question}', [AIController::class, 'generateFeedback']);

    // Exportations PDF et Excel
    Route::get('/export/results/excel', [ExportController::class, 'globalExcel']);
    Route::get('/export/results/pdf', [ExportController::class, 'globalPdf']);
    Route::get('/export/attempts/{id}/pdf', [ExportController::class, 'attemptPdf']);

    // Notifications
    Route::get('/notifications', [\App\Http\Controllers\Student\NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [\App\Http\Controllers\Student\NotificationController::class, 'markAsRead']);
    Route::patch('/notifications/read-all', [\App\Http\Controllers\Student\NotificationController::class, 'markAllAsRead']);
  });
});
