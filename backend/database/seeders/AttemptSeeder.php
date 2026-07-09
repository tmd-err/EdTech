<?php

namespace Database\Seeders;

use App\Models\Attempt;
use Illuminate\Database\Seeder;

class AttemptSeeder extends Seeder
{
    public function run(): void
    {
        // John Student (id=3) a passe l examen Reseaux (id=3) - exam closed
        Attempt::create([
            'user_id' => 3,
            'exam_id' => 3,
            'score' => 6,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(1),
        ]);

        // John Student (id=3) en train de faire des tentatives exam open
        Attempt::create([
            'user_id' => 3,
            'exam_id' => 2,
            'score' => null,
            'status' => 'in_progress',
            'submitted_at' => null,
        ]);
        // Etudiants GI bac+2 ayant passe l examen Reseaux (exam closed)
        Attempt::create([
            'user_id' => 4, // etudiant factory
            'exam_id' => 3,
            'score' => 14,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(1),
        ]);

        Attempt::create([
            'user_id' => 5,
            'exam_id' => 3,
            'score' => 8,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(1),
        ]);

        Attempt::create([
            'user_id' => 6,
            'exam_id' => 3,
            'score' => 18,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(1),
        ]);

        Attempt::create([
            'user_id' => 7,
            'exam_id' => 3,
            'score' => 5,
            'status' => 'submitted',
            'submitted_at' => now()->subDays(1),
        ]);

        // Un etudiant dont le timer a expire
        Attempt::create([
            'user_id' => 8,
            'exam_id' => 3,
            'score' => 0,
            'status' => 'expired',
            'submitted_at' => now()->subDays(1),
        ]);

        // Dynamic attempts seeding for Finance
        $financeStudents = \App\Models\User::where('department_id', 2)->where('role', 'student')->get();
        $financeExam = \App\Models\Exam::where('department_id', 2)->first();
        if ($financeStudents->count() >= 3 && $financeExam) {
            // Student 1 passes
            Attempt::create([
                'user_id' => $financeStudents[0]->id,
                'exam_id' => $financeExam->id,
                'score' => 15,
                'status' => 'submitted',
                'submitted_at' => now()->subHours(5),
            ]);
            // Student 2 passes
            Attempt::create([
                'user_id' => $financeStudents[1]->id,
                'exam_id' => $financeExam->id,
                'score' => 12,
                'status' => 'submitted',
                'submitted_at' => now()->subHours(4),
            ]);
            // Student 3 fails
            Attempt::create([
                'user_id' => $financeStudents[2]->id,
                'exam_id' => $financeExam->id,
                'score' => 8,
                'status' => 'submitted',
                'submitted_at' => now()->subHours(3),
            ]);
            // Remaining 2 students will be absent
        }

        // Dynamic attempts seeding for Marketing
        $marketingStudents = \App\Models\User::where('department_id', 3)->where('role', 'student')->get();
        $marketingExam = \App\Models\Exam::where('department_id', 3)->first();
        if ($marketingStudents->count() >= 2 && $marketingExam) {
            // Student 1 passes
            Attempt::create([
                'user_id' => $marketingStudents[0]->id,
                'exam_id' => $marketingExam->id,
                'score' => 16,
                'status' => 'submitted',
                'submitted_at' => now()->subHours(6),
            ]);
            // Student 2 fails
            Attempt::create([
                'user_id' => $marketingStudents[1]->id,
                'exam_id' => $marketingExam->id,
                'score' => 7,
                'status' => 'submitted',
                'submitted_at' => now()->subHours(5),
            ]);
            // Remaining 1 student will be absent
        }
    }
}
