<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'Génie Informatique'],
            ['name' => 'Finance'],
            ['name' => 'Marketing'],
        ];

        foreach ($departments as $department) {
            Department::create($department);
        }
    }
}