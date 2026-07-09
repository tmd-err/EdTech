<?php

namespace App\Exports;

use App\Models\Attempt;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithDrawings;
use Maatwebsite\Excel\Concerns\WithCustomStartCell;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;

class StudentResultsExport implements FromCollection, WithHeadings, WithMapping, WithDrawings, WithCustomStartCell
{
    protected $userId;

    // On passe l'ID de l'étudiant au constructeur
    public function __construct($userId)
    {
        $this->userId = $userId;
    }

    // On récupère uniquement les tentatives (examens passés) de cet étudiant
    public function collection()
    {
        return Attempt::with('exam.subject')->where('user_id', $this->userId)->get();
    }

    // On définit les en-têtes des colonnes Excel
    public function headings(): array
    {
        return [
            'Submission Date',
            'Subject',
            'Exam Title',
            'Level',
            'Score Obtained',
            'Total Score',
            'Status (Pass/Fail)'
        ];
    }

    // On mappe les données de chaque tentative dans les bonnes colonnes
    public function map($attempt): array
    {
        $isPassed = $attempt->score >= ($attempt->exam->passing_score ?? 10) ? 'Passed' : 'Failed';

        return [
            $attempt->submitted_at ? $attempt->submitted_at->format('Y-m-d H:i') : '-',
            $attempt->exam->subject->name ?? '-',
            $attempt->exam->title ?? '-',
            $attempt->exam->level ?? '-',
            $attempt->score,
            $attempt->exam->total_score ?? '-',
            $isPassed,
        ];
    }

    public function drawings()
    {
        $drawing = new Drawing();
        $drawing->setName('Logo');
        $drawing->setDescription('EdTech Logo');
        $drawing->setPath(public_path('images/logo.png'));
        $drawing->setHeight(60);
        $drawing->setCoordinates('A1');
        $drawing->setOffsetX(10);
        $drawing->setOffsetY(10);

        return $drawing;
    }

    public function startCell(): string
    {
        return 'A6';
    }
}