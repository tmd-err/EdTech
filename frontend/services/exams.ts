import { apiFetch } from "@/lib/api";
import {
  CreateChoicePayload,
  CreateExamPayload,
  CreateQuestionPayload,
} from "@/types/exams";

export const ExamService = {
  list: async () => apiFetch("/teacher/exams"),

  get: async (examId: number) => apiFetch(`/teacher/exams/${examId}`),

  getAnalytics: async (examId: number) => apiFetch(`/teacher/exams/${examId}/analytics`),

  create: async (payload: CreateExamPayload) =>
    apiFetch("/teacher/exams", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: async (examId: number, payload: Partial<CreateExamPayload>) =>
    apiFetch(`/teacher/exams/${examId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  remove: async (examId: number) =>
    apiFetch(`/teacher/exams/${examId}`, { method: "DELETE" }),

  togglePublish: async (examId: number) =>
    apiFetch(`/teacher/exams/${examId}/publish`, { method: "POST" }),

  addQuestion: async (examId: number, payload: CreateQuestionPayload) =>
    apiFetch(`/teacher/exams/${examId}/questions`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateQuestion: async (
    examId: number,
    questionId: number,
    payload: CreateQuestionPayload
  ) =>
    apiFetch(`/teacher/exams/${examId}/questions/${questionId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  removeQuestion: async (examId: number, questionId: number) =>
    apiFetch(`/teacher/exams/${examId}/questions/${questionId}`, {
      method: "DELETE",
    }),

  addChoice: async (questionId: number, payload: CreateChoicePayload) =>
    apiFetch(`/teacher/questions/${questionId}/choices`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateChoice: async (
    questionId: number,
    choiceId: number,
    payload: CreateChoicePayload
  ) =>
    apiFetch(`/teacher/questions/${questionId}/choices/${choiceId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  removeChoice: async (questionId: number, choiceId: number) =>
    apiFetch(`/teacher/questions/${questionId}/choices/${choiceId}`, {
      method: "DELETE",
    }),

  getSubjects: async () => apiFetch("/teacher/subjects"),

  getDepartments: async () => apiFetch("/teacher/departments"),
};
