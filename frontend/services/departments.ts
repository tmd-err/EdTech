import { apiFetch } from "@/lib/api";
import { Department } from "@/types/department";

export const departmentService = {

  getAll: async (): Promise<Department[]> => {
    return await apiFetch("/admin/departments", { 
      method: "GET" 
    });
  },

  create: async (name: string): Promise<Department> => {
    const res = await apiFetch("/admin/departments", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    return res.department;
  },

  update: async (id: number, name: string): Promise<Department> => {
    const res = await apiFetch(`/admin/departments/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    return res.department;
  },

  delete: async (id: number): Promise<void> => {
    await apiFetch(`/admin/departments/${id}`, { 
      method: "DELETE" 
    });
  },
};