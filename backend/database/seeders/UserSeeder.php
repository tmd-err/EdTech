<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
   public function run(): void
    {
        // Create an Admin
        User::create([
        'name' => 'Platform Admin',
        'email' => 'admin@mail.com',
        'password' => bcrypt('123456'),
        'role' => 'admin',
    ]);

        // Create a Teacher
        User::create([
        'name' => 'Exam Teacher',
        'email' => 'teacher@mail.com',
        'password' => bcrypt('123456'),
        'role' => 'teacher', // This forces it to be a teacher!
        ]);

        // Create a Student
        User::create([
            'name' => 'John Student',
            'email' => 'student@mail.com',
            'password' => bcrypt('123456'),
            'role' => 'student',
            'level' => 'bac+2',
            'department_id' => 1
        ]);

        // Etudiants GI bac+2
        User::factory(5)->create([
            'role' => 'student',
            'password' => bcrypt('123456'),
            'level' => 'bac+2',
            'department_id' => 1,
        ]);

        // Etudiants Finance bac+3
        User::factory(5)->create([
            'password' => bcrypt('123456'),
            'role' => 'student',
            'level' => 'bac+3',
            'department_id' => 2,
        ]);

        // Etudiants Marketing bac+2
        User::factory(3)->create([
            'password' => bcrypt('123456'),
            'role' => 'student',
            'level' => 'bac+2',
            'department_id' => 3, 
        ]);

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
    }
}
