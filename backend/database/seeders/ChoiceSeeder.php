<?php

namespace Database\Seeders;

use App\Models\Choice;
use Illuminate\Database\Seeder;

class ChoiceSeeder extends Seeder
{
    public function run(): void
    {
        // Choix Question 1 Complexite tri fusion (mcq)
        Choice::create(['question_id' => 1, 'content' => 'O(n log n)', 'is_correct' => true]);
        Choice::create(['question_id' => 1, 'content' => 'O(n²)', 'is_correct' => false]);
        Choice::create(['question_id' => 1, 'content' => 'O(n)', 'is_correct' => false]);
        Choice::create(['question_id' => 1, 'content' => 'O(log n)', 'is_correct' => false]);

        // Choix Question 2 Tri a bulles (true_false)
        Choice::create(['question_id' => 2, 'content' => 'Vrai', 'is_correct' => false]);
        Choice::create(['question_id' => 2, 'content' => 'Faux', 'is_correct' => true]);

        // Choix Question 3 Algorithmes O(n log n) (mcq multiple)
        Choice::create(['question_id' => 3, 'content' => 'Tri fusion', 'is_correct' => true]);
        Choice::create(['question_id' => 3, 'content' => 'Tri rapide', 'is_correct' => true]);
        Choice::create(['question_id' => 3, 'content' => 'Tri a bulles', 'is_correct' => false]);
        Choice::create(['question_id' => 3, 'content' => 'Tri par insertion', 'is_correct' => false]);

        // Choix Question 4 Cle primaire (mcq)
        Choice::create(['question_id' => 4, 'content' => 'Un attribut qui identifie uniquement chaque enregistrement', 'is_correct' => true]);
        Choice::create(['question_id' => 4, 'content' => 'Un attribut qui peut etre NULL', 'is_correct' => false]);
        Choice::create(['question_id' => 4, 'content' => 'Un attribut qui pointe vers une autre table', 'is_correct' => false]);

        // Choix Question 5  Cle etrangere NULL (true_false)
        Choice::create(['question_id' => 5, 'content' => 'Vrai', 'is_correct' => true]);
        Choice::create(['question_id' => 5, 'content' => 'Faux', 'is_correct' => false]);

        // Choix Question 6  Protocole transfert fichiers (mcq)
        Choice::create(['question_id' => 6, 'content' => 'FTP', 'is_correct' => true]);
        Choice::create(['question_id' => 6, 'content' => 'HTTP', 'is_correct' => false]);
        Choice::create(['question_id' => 6, 'content' => 'SMTP', 'is_correct' => false]);
        Choice::create(['question_id' => 6, 'content' => 'DNS', 'is_correct' => false]);

        // Choix Question 7 TCP oriente connexion (true_false)
        Choice::create(['question_id' => 7, 'content' => 'Vrai', 'is_correct' => true]);
        Choice::create(['question_id' => 7, 'content' => 'Faux', 'is_correct' => false]);
    }
}