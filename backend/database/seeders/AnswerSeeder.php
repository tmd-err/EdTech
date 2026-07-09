<?php

namespace Database\Seeders;

use App\Models\Answer;
use Illuminate\Database\Seeder;

class AnswerSeeder extends Seeder
{
    public function run(): void
    {
        // Attempt 1 -- John Student -- FTP bonne reponse, Faux mauvaise reponse
        Answer::create(['attempt_id' => 1, 'question_id' => 6, 'choice_id' => 16]); // FTP -- bonne reponse
        Answer::create(['attempt_id' => 1, 'question_id' => 7, 'choice_id' => 21]); // Faux -- mauvaise reponse

        // Attempt 2 -- bonne reponse sur les deux
        Answer::create(['attempt_id' => 2, 'question_id' => 6, 'choice_id' => 16]); // FTP -- bonne reponse
        Answer::create(['attempt_id' => 2, 'question_id' => 7, 'choice_id' => 20]); // Vrai -- bonne reponse

        // Attempt 3 -- mauvaise sur Q6, bonne sur Q7
        Answer::create(['attempt_id' => 3, 'question_id' => 6, 'choice_id' => 17]); // HTTP -- mauvaise reponse
        Answer::create(['attempt_id' => 3, 'question_id' => 7, 'choice_id' => 20]); // Vrai -- bonne reponse

        // Attempt 4 -- bonne reponse sur les deux
        Answer::create(['attempt_id' => 4, 'question_id' => 6, 'choice_id' => 16]); // FTP -- bonne reponse
        Answer::create(['attempt_id' => 4, 'question_id' => 7, 'choice_id' => 20]); // Vrai -- bonne reponse

        // Attempt 5 -- mauvaise sur les deux
        Answer::create(['attempt_id' => 5, 'question_id' => 6, 'choice_id' => 17]); // HTTP -- mauvaise reponse
        Answer::create(['attempt_id' => 5, 'question_id' => 7, 'choice_id' => 21]); // Faux -- mauvaise reponse
            
        }
}
