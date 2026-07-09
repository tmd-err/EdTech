import { apiFetch } from "@/lib/api";

export const UserService = {
  getPaginatedList: async (filters?: {
    role?: string;
    department_id?: string | number;
    level?: string;
    status?: string;
    q?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          params.append(key, val.toString());
        }
      });
    }
    const queryString = params.toString() ? `?${params.toString()}` : "";
    return apiFetch(`/admin/users${queryString}`, {
      method: "GET",
    });
  },

  createByAdmin: async (payload: any) => {
    return apiFetch("/admin/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateByAdmin: async (userId: number, payload: any) => {
    return apiFetch(`/admin/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  toggleStatus: async (userId: number) => {
    return apiFetch(`/admin/users/${userId}/toggle-status`, {
      method: "PATCH",
    });
  },
};