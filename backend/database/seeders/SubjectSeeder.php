<?php

namespace Database\Seeders;

use App\Models\Subject;
use Illuminate\Database\Seeder;

class SubjectSeeder extends Seeder
{
    public function run(): void
    {
        $subjects = [
            ['name' => 'Algorithmique'],
            ['name' => 'Base de données'],
            ['name' => 'Réseaux'],
            ['name' => 'Programmation Web'],
            ['name' => 'Systèmes d\'exploitation'],
        ];

        foreach ($subjects as $subject) {
            Subject::create($subject);
        }
    }
}
