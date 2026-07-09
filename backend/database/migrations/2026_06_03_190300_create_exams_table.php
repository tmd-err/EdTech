<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exams', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('level', ['bac+1', 'bac+2', 'bac+3', 'bac+4', 'bac+5']);
            $table->Integer('duration'); // nbr de minutes non negatif et non null
            $table->Float('total_score'); // bareme non negatif et non null
            $table->Float('passing_score'); 
            // note de passage ou reussite non negatif et non null
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->enum('type', ['normal', 'rattrapage'])->default('normal');
            $table->enum('status', ['draft', 'published', 'open', 'closed'])
                  ->default('draft');
            $table->foreignId('subject_id')
                  ->constrained('subjects')
                  ->restrictOnDelete();
            $table->foreignId('department_id')
                  ->constrained('departments')
                  ->restrictOnDelete();
            $table->foreignId('created_by')
                  ->constrained('users')
                  ->restrictOnDelete();
            $table->unique(['subject_id', 'department_id', 'level', 'type', 'starts_at']); 
            // un seul exam par combinaison de ces attributs 
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exams');
    }
};