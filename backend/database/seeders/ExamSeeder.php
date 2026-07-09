<?php

namespace Database\Seeders;

use App\Models\Exam;
use Illuminate\Database\Seeder;

class ExamSeeder extends Seeder
{
    public function run(): void
    {
        // Examen Algorithmique GI bac+2
        Exam::create([
            'title' => 'Examen Algorithmique S2',
            'level' => 'bac+2',
            'duration' => 60,
            'total_score' => 6,
            'passing_score' => 3,
            'max_attempts' => 2,
            'starts_at' => now()->addDays(1),
            'ends_at' => now()->addDays(1)->addHours(2),
            'type' => 'normal',
            'status' => 'published',
            'subject_id' => 1, // Algorithmique
            'department_id' => 1, // GI
            'created_by' => 2, // Exam Teacher id 2 car admin es crée avant avant
        ]);

        // Examen Base de données GI bac+2
        Exam::create([
            'title' => 'Examen Base de donnees S2',
            'level' => 'bac+2',
            'duration' => 90,
            'total_score' => 6,
            'passing_score' => 3,
            'max_attempts' => 1,
            'starts_at' => now()->subHours(1),
            'ends_at' => now()->addHours(2),
            'type' => 'normal',
            'status' => 'open',
            'subject_id' => 2, // Base de donnees
            'department_id' => 1, // GI
            'created_by' => 2, // Exam Teacher
        ]);

        // Examen Réseaux GI bac+3
        Exam::create([
            'title' => 'Examen Reseaux S1',
            'level' => 'bac+3',
            'duration' => 60,
            'total_score' => 6,
            'passing_score' => 3,
            'max_attempts' => 1,
            'starts_at' => now()->subDays(1), 
            'ends_at' => now()->addDays(2), 
            'type' => 'normal',
            'status' => 'published',
            'subject_id' => 3, // Reseaux
            'department_id' => 1, // GI
            'created_by' => 2, // Exam Teacher
        ]);

        // Examen Finance d'Entreprise Finance bac+3
        Exam::create([
            'title' => 'Analyse Financière & Evaluation',
            'level' => 'bac+3',
            'duration' => 120,
            'total_score' => 20,
            'passing_score' => 10,
            'max_attempts' => 1,
            'starts_at' => now()->subDays(1),
            'ends_at' => now()->addHours(2),
            'type' => 'normal',
            'status' => 'published',
            'subject_id' => \App\Models\Subject::where('name', 'Finance d\'Entreprise')->first()?->id ?? 1,
            'department_id' => 2, // Finance
            'created_by' => 2, // Exam Teacher
        ]);

        // Examen Marketing Digital Marketing bac+2
        Exam::create([
            'title' => 'Stratégie Marketing Digital',
            'level' => 'bac+2',
            'duration' => 90,
            'total_score' => 20,
            'passing_score' => 10,
            'max_attempts' => 1,
            'starts_at' => now()->subDays(1),
            'ends_at' => now()->addHours(2),
            'type' => 'normal',
            'status' => 'published',
            'subject_id' => \App\Models\Subject::where('name', 'Marketing Digital')->first()?->id ?? 1,
            'department_id' => 3, // Marketing
            'created_by' => 2, // Exam Teacher
        ]);
    }
}