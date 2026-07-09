import * as z from "zod";

export const createUserSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  email: z.string().email("Format d'email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  role: z.enum(["student", "teacher"]),
  department_id: z.string().nullable().optional(),
  level: z.enum(["bac+1", "bac+2", "bac+3", "bac+4", "bac+5"]).nullable().optional(),
}).superRefine((data, ctx) => {
  if (data.role === "student") {
    if (!data.department_id || data.department_id.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["department_id"],
        message: "La filière est obligatoire pour les étudiants",
      });
    }
    if (!data.level) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["level"],
        message: "Le niveau académique est obligatoire pour les étudiants",
      });
    }
  }
});

export type CreateUserPayload = z.infer<typeof createUserSchema>;

export type UserStatus = 'active' | 'inactive';

export interface UserEntity {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  status: UserStatus;
  department_id?: number | null;
  department?: { id: number; name: string } | null;
  level?: 'bac+1' | 'bac+2' | 'bac+3' | 'bac+4' | 'bac+5' | null;
  created_at: string;
}

export interface AdminServiceResponse {
  status: string;
  message: string;
  user?: UserEntity;
}

export interface PaginatedUsersResponse {
  status: string;
  data: UserEntity[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}