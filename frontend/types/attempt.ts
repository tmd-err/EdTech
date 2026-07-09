import { ExamEntity } from './exams';

export type AttemptStatus = 'in_progress' | 'submitted' | 'expired' | 'abandoned';

export interface Attempt {
    id: number;
    exam_id: number;
    status: AttemptStatus;
    score: number | null;
    started_at: string;
    submitted_at: string | null;
    is_flagged: boolean;
    remaining_seconds: number;
    exam?: ExamEntity;
}

export interface Choice {
    id: number;
    content: string;
}

export interface Question {
    id: number;
    content: string;
    type: 'mcq' | 'true_false';
    points: number;
    multiple_choices: boolean;
    order?: number;
    choices: Choice[];
}

export interface AnswerPayload {
    question_id: number;
    choice_id?: number | null;
    content?: string | null;
}

export interface AvailableExam {
    id: number;
    title: string;
    level: string;
    type: string;
    duration: number;
    total_score: number;
    passing_score: number;
    starts_at: string;
    ends_at: string;
    subject: string;
    department: string;
    max_attempts: number;
    questions_count: number;
    is_active?: boolean;
    is_future?: boolean;
    is_past?: boolean;
}