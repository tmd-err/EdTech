import { apiFetch } from "@/lib/api";
import { Subject } from "@/types/subject";

export const subjectService = {
  getAll: async (): Promise<Subject[]> => {
    return await apiFetch("/admin/subjects", { 
      method: "GET" 
    });
  },

  create: async (name: string): Promise<Subject> => {
    const res = await apiFetch("/admin/subjects", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    return res.subject;
  },

  update: async (id: number, name: string): Promise<Subject> => {
    const res = await apiFetch(`/admin/subjects/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    return res.subject;
  },

  delete: async (id: number): Promise<void> => {
    await apiFetch(`/admin/subjects/${id}`, { 
      method: "DELETE" 
    });
  },
};