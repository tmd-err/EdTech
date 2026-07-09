import { apiFetch } from "@/lib/api";
import { AttemptStatus } from "@/types/grades";

export const GradeService = {
  list: async (params?: { exam_id?: number; status?: AttemptStatus }) => {
    const search = new URLSearchParams();
    if (params?.exam_id) search.set("exam_id", String(params.exam_id));
    if (params?.status) search.set("status", params.status);
    const query = search.toString();
    return apiFetch(`/teacher/grades${query ? `?${query}` : ""}`);
  },

  get: async (attemptId: number) =>
    apiFetch(`/teacher/grades/${attemptId}`),
};
