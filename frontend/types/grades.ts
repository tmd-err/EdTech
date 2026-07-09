export type AttemptStatus = "in_progress" | "submitted" | "expired";

export interface GradeUser {
  id: number;
  name: string;
  email: string;
}

export interface GradeExamSummary {
  id: number;
  title: string;
  passing_score: number;
  total_score: number;
  subject_id?: number;
  subject?: { id: number; name: string };
}

export interface GradeAnswer {
  id: number;
  attempt_id: number;
  question_id: number;
  choice_id: number;
  question?: {
    id: number;
    content: string;
    points: number;
    type: string;
  };
  choice?: {
    id: number;
    content: string;
    is_correct: boolean;
  };
}

export interface GradeAttempt {
  id: number;
  user_id: number;
  exam_id: number;
  score: number | null;
  status: AttemptStatus;
  submitted_at: string | null;
  created_at: string;
  user?: GradeUser;
  exam?: GradeExamSummary;
  answers?: GradeAnswer[];
}
