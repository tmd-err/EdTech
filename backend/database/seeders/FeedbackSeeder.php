<?php

namespace Database\Seeders;

use App\Models\Feedback;
use Illuminate\Database\Seeder;

class FeedbackSeeder extends Seeder
{
    public function run(): void
    {
        // Feedback de John Student sur l examen Reseaux (exam closed)
        Feedback::create([
            'user_id' => 3,
            'exam_id' => 3,
            'comment' => 'Examen bien structure mais un peu difficile.',
            'rating' => 4,
        ]);
    }
}