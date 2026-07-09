<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attempts', function (Blueprint $table) {
            $table->id();
            $table->float('score')->nullable(); 
            $table->enum('status', ['in_progress', 'submitted', 'expired'])
                  ->default('in_progress');
            $table->dateTime('started_at')->nullable();
            $table->dateTime('submitted_at')->nullable(); 
            $table->foreignId('user_id')
                  ->constrained('users')
                  ->restrictOnDelete();
            $table->foreignId('exam_id')
                  ->constrained('exams')
                  ->restrictOnDelete();
            $table->unique(['user_id', 'exam_id']); 
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attempts');
    }
};