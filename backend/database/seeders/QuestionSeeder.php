<?php

namespace Database\Seeders;

use App\Models\Question;
use Illuminate\Database\Seeder;

class QuestionSeeder extends Seeder
{
    public function run(): void
    {
        // Questions Examen Algorithmique (exam_id = 1)
        Question::create([
            'exam_id' => 1,
            'content' => 'Quelle est la complexite du tri fusion ?',
            'type' => 'mcq',
            'points' => 4,
            'multiple_choices' => false,
        ]);

        Question::create([
            'exam_id' => 1,
            'content' => 'Le tri a bulles est un algorithme efficace pour de grands tableaux.',
            'type' => 'true_false',
            'points' => 2,
            'multiple_choices' => false,
        ]);

        Question::create([
            'exam_id' => 1,
            'content' => 'Quels algorithmes ont une complexite O(n log n) ?',
            'type' => 'mcq',
            'points' => 4,
            'multiple_choices' => true,
        ]);

        // Questions Examen Base de donnees (exam_id = 2)
        Question::create([
            'exam_id' => 2,
            'content' => 'Qu est ce qu une cle primaire ?',
            'type' => 'mcq',
            'points' => 4,
            'multiple_choices' => false,
        ]);

        Question::create([
            'exam_id' => 2,
            'content' => 'Une cle etrangere peut etre NULL.',
            'type' => 'true_false',
            'points' => 2,
            'multiple_choices' => false,
        ]);

        // Questions Examen Reseaux (exam_id = 3)
        Question::create([
            'exam_id' => 3,
            'content' => 'Quel protocole est utilise pour le transfert de fichiers ?',
            'type' => 'mcq',
            'points' => 4,
            'multiple_choices' => false,
        ]);

        Question::create([
            'exam_id' => 3,
            'content' => 'TCP est un protocole oriente connexion.',
            'type' => 'true_false',
            'points' => 2,
            'multiple_choices' => false,
        ]);
    }
}
