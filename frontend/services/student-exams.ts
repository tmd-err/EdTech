import { apiFetch } from "@/lib/api";
import { ExamEntity } from "@/types/exams";
import { AvailableExam, Attempt, Question, AnswerPayload } from "@/types/attempt";

export interface SubmitAnswerPayload {
  question_id: number;
  choice_id: number;
}

export interface SubmitResponse {
  message: string;
  score?: number;
  total_points?: number;
}

export interface SyncAnswersResponse {
  message: string;
}

export interface SaveAnswerResponse {
  message: string;
  answer: {
    attempt_id: number;
    question_id: number;
    choice_id: number | null;
    content: string | null;
    updated_at: string;
    created_at: string;
  };
}

export const StudentExamService = {
  list: async (): Promise<{ data: ExamEntity[] }> =>
    apiFetch("/student/exams"),

  submit: async (examId: number, answers: SubmitAnswerPayload[]): Promise<{ message: string }> =>
    apiFetch(`/student/exams/${examId}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  getAvailable: async (): Promise<{ success: boolean; data: AvailableExam[] }> =>
    apiFetch("/student/exams/available"),

  start: async (examId: number): Promise<{ message: string; attempt_id: number }> =>
    apiFetch(`/student/exams/${examId}/start`, { method: "POST" }),

  getAttempts: async (): Promise<Attempt[]> =>
    apiFetch("/student/attempts"),

  getAttempt: async (attemptId: number): Promise<Attempt> =>
    apiFetch(`/student/attempts/${attemptId}`),

  getQuestions: async (attemptId: number): Promise<Question[]> =>
    apiFetch(`/student/attempts/${attemptId}/questions`),

  saveAnswer: async (attemptId: number, answer: AnswerPayload): Promise<SaveAnswerResponse> =>
    apiFetch(`/student/attempts/${attemptId}/answers`, {
      method: "POST",
      body: JSON.stringify(answer),
    }),

  syncAnswers: async (attemptId: number, answers: AnswerPayload[]): Promise<SyncAnswersResponse> =>
    apiFetch(`/student/attempts/${attemptId}/sync`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  submitAttempt: async (attemptId: number): Promise<{ message: string; score: number; total_points: number }> =>
    apiFetch(`/student/attempts/${attemptId}/submit`, { method: "POST" }),
};