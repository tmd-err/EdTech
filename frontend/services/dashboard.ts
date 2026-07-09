import { apiFetch } from "@/lib/api"; 
import { 
  AdminDashboardStats, 
  TeacherDashboardStats, 
  StudentDashboardStats 
} from "@/types/dashboard";

export const dashboardService = {
  getAdminStats: async (filters?: {
    department_id?: number | string;
    student_name?: string;
    level?: string;
    is_active?: boolean | string;
    role?: string;
  }): Promise<AdminDashboardStats> => {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          query.append(key, val.toString());
        }
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return await apiFetch(`/dashboard/admin${queryString}`, { method: 'GET' });
  },

  getTeacherStats: async (): Promise<TeacherDashboardStats> => {
    return await apiFetch('/dashboard/teacher', { method: 'GET' });
  },

  getStudentStats: async (): Promise<StudentDashboardStats> => {
    return await apiFetch('/dashboard/student', { method: 'GET' });
  }
};