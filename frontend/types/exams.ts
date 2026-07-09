export type ExamStatus = "draft" | "published" | "open" | "closed";
export type ExamType = "normal" | "rattrapage";
export type ExamLevel = "bac+1" | "bac+2" | "bac+3" | "bac+4" | "bac+5";
export type QuestionType = "mcq" | "true_false";

export interface NamedEntity {
  id: number;
  name: string;
}

export interface ChoiceEntity {
  id: number;
  content: string;
  is_correct: boolean;
  question_id: number;
}

export interface QuestionEntity {
  id: number;
  content: string;
  type: QuestionType;
  points: number;
  multiple_choices: boolean;
  exam_id: number;
  choices?: ChoiceEntity[];
}

export interface ExamEntity {
  id: number;
  title: string;
  level: ExamLevel;
  duration: number;
  total_score: number;
  passing_score: number;
  max_attempts: number;
  starts_at: string;
  ends_at: string;
  type: ExamType;
  status: ExamStatus;
  subject_id: number;
  department_id: number;
  created_by: number;
  questions_count?: number;
  subject?: NamedEntity;
  department?: NamedEntity;
  questions?: QuestionEntity[];
}

export interface CreateExamPayload {
  title: string;
  level: ExamLevel;
  duration: number;
  total_score: number;
  passing_score: number;
  max_attempts: number;
  starts_at: string;
  ends_at: string;
  type: ExamType;
  subject_id: number;
  department_id: number;
}

export interface CreateQuestionPayload {
  content: string;
  type: QuestionType;
  points: number;
  multiple_choices?: boolean;
}

export interface CreateChoicePayload {
  content: string;
  is_correct: boolean;
}

export interface ExamAnalyticsData {
  exam: {
    id: number;
    title: string;
    subject: string;
    department: string;
    total_score: number;
    passing_score: number;
    status: ExamStatus;
  };
  global_results: {
    total_attempts: number;
    average_score: number;
    max_score: number;
    min_score: number;
    success_rate: number;
    distribution: {
      insufficient: number;
      failed: number;
      passed: number;
      excellent: number;
    };
  };
  questions_performance: {
    id: number;
    content: string;
    total_answers: number;
    correct_answers: number;
    correct_rate: number;
    incorrect_rate: number;
    choices: {
      id: number;
      content: string;
      is_correct: boolean;
      count: number;
    }[];
  }[];
  frequent_errors: {
    question_id: number;
    question_content: string;
    wrong_choice_content: string;
    selections_count: number;
    error_rate: number;
  }[];
}
