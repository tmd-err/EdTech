"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserService } from "@/services/users";
import { departmentService } from "@/services/departments"; 
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import * as z from "zod";

const editUserSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  email: z.string().email("Format d'email invalide"),
  password: z.string().optional().or(z.literal("")),
  role: z.enum(["student", "teacher"]),
  department_id: z.string().nullable().optional(),
  level: z.enum(["bac+1", "bac+2", "bac+3", "bac+4", "bac+5"]).nullable().optional(),
}).superRefine((data, ctx) => {
  if (data.password && data.password.length > 0 && data.password.length < 6) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["password"],
      message: "Le mot de passe doit contenir au moins 6 caractères",
    });
  }
  if (data.role === "student") {
    if (!data.department_id || String(data.department_id).trim() === "") {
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

type EditUserPayload = z.infer<typeof editUserSchema>;

interface Department {
  id: number | string;
  name: string;
}

interface UpdateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any | null;  
  onUserUpdated: () => void;
}

export default function UpdateUserModal({ isOpen, onClose, user, onUserUpdated }: UpdateUserModalProps) {
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [dbDepartments, setDbDepartments] = useState<Department[]>([]);
  const [loadingDepts, setLoadingDepts] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<EditUserPayload>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "student",
      department_id: "",
      level: null,
    },
  });

  const selectedRole = watch("role");
  const currentDeptId = watch("department_id");

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        email: user.email || "",
        password: "",
        role: user.role || "student",
        department_id: user.department_id != null ? String(user.department_id) : "",
        level: user.level || null,
      });
    }
    setGlobalError(null);
  }, [user, reset]);

  useEffect(() => {
    if (!isOpen) return;
    
    async function loadFiliers() {
      setLoadingDepts(true);
      try {
        const response = await departmentService.getAll();
        if (response && typeof response === "object" && "data" in response) {
          setDbDepartments((response as any).data || []);
        } else if (Array.isArray(response)) {
          setDbDepartments(response);
        } else {
          setDbDepartments([]);
        }
      } catch (err) {
        console.error(err);
        setGlobalError("Impossible de charger les filières depuis le serveur.");
      } finally {
        setLoadingDepts(false);
      }
    }
    loadFiliers();
  }, [isOpen]);

  useEffect(() => {
    if (selectedRole === "teacher") {
      setValue("department_id", "");
      setValue("level", null);
    }
  }, [selectedRole, setValue]);

  if (!isOpen || !user) return null;

  const onSubmit = async (data: EditUserPayload) => {
    setGlobalError(null);
    
    const payload = {
      ...data,
      password: data.password === "" ? undefined : data.password,
      department_id: data.role === "student" && data.department_id !== "" ? data.department_id : null
    };

    toast.promise(UserService.updateByAdmin(user.id, payload), {
      loading: "Mise à jour du profil en cours...",
      success: () => {
        onUserUpdated();
        onClose();
        return "Le profil de l'utilisateur a été mis à jour avec succès !";
      },
      error: (error: any) => {
        if (error.errors) {
          Object.keys(error.errors).forEach((key) => {
            setError(key as any, {
              type: "server",
              message: error.errors[key][0],
            });
          });
          return "Erreur de validation des données.";
        }
        const systemMessage = error.message || "Une erreur est survenue lors de la mise à jour.";
        setGlobalError(systemMessage);
        return systemMessage;
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 w-full max-w-md rounded-xl p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        
        <button 
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-sm font-bold"
        >
          ✕
        </button>

        <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50 mb-4">Edit Profile Registry</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {globalError && (
            <div className="p-3 text-xs font-semibold rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600">
              𐄂 {globalError}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Full Name</label>
            <input
              type="text"
              {...register("name")}
              className={`w-full h-10 rounded-lg border bg-transparent px-3 text-sm outline-none transition-all ${
                errors.name ? "border-rose-500 focus:border-rose-500" : "border-slate-200 focus:border-slate-900 dark:border-zinc-800"
              }`}
            />
            {errors.name && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.name.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Email Address</label>
            <input
              type="text"
              {...register("email")}
              className={`w-full h-10 rounded-lg border bg-transparent px-3 text-sm outline-none transition-all ${
                errors.email ? "border-rose-500 focus:border-rose-500" : "border-slate-200 focus:border-slate-900 dark:border-zinc-800"
              }`}
            />
            {errors.email && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.email.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">
              Password Overwrite <span className="text-[10px] text-slate-400 normal-case font-normal">(Leave blank to preserve current)</span>
            </label>
            <input
              type="password"
              {...register("password")}
              placeholder="••••••••"
              className={`w-full h-10 rounded-lg border bg-transparent px-3 text-sm outline-none transition-all ${
                errors.password ? "border-rose-500 focus:border-rose-500" : "border-slate-200 focus:border-slate-900 dark:border-zinc-800"
              }`}
            />
            {errors.password && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.password.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Account Access Role</label>
            <select
              {...register("role")}
              className="w-full h-10 rounded-lg border border-slate-200 bg-white dark:bg-zinc-950 dark:border-zinc-800 px-3 text-sm outline-none cursor-pointer focus:border-slate-900"
            >
              <option value="student">Student (Étudiant)</option>
              <option value="teacher">Teacher (Enseignant)</option>
            </select>
            {errors.role && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.role.message}</p>}
          </div>

          {selectedRole === "student" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-dashed border-slate-100 dark:border-zinc-800 animate-in fade-in slide-in-from-top-2 duration-200">
              
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Department</label>
                <select
                  {...register("department_id")}
                  disabled={loadingDepts}
                  value={currentDeptId || ""}
                  onChange={(e) => setValue("department_id", e.target.value, { shouldValidate: true })}
                  className={`w-full h-10 rounded-lg border bg-white dark:bg-zinc-950 px-3 text-sm outline-none cursor-pointer focus:border-slate-900 ${
                    errors.department_id ? "border-rose-500" : "border-slate-200 dark:border-zinc-800"
                  }`}
                >
                  {loadingDepts ? (
                    <option value="">Chargement...</option>
                  ) : (
                    <>
                      <option value="">Sélectionner une filière...</option>
                      {dbDepartments.map((dept) => (
                        <option key={dept.id} value={String(dept.id)}>
                          {dept.name}
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {errors.department_id && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.department_id.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Niveau Académique</label>
                <select
                  {...register("level")}
                  className={`w-full h-10 rounded-lg border bg-white dark:bg-zinc-950 px-3 text-sm outline-none cursor-pointer focus:border-slate-900 ${
                    errors.level ? "border-rose-500" : "border-slate-200 dark:border-zinc-800"
                  }`}
                >
                  <option value="">Sélectionner un niveau...</option>
                  <option value="bac+1">Bac +1 (1ère Année)</option>
                  <option value="bac+2">Bac +2 (2ème Année)</option>
                  <option value="bac+3">Bac +3 (Licence / Bachelor)</option>
                  <option value="bac+4">Bac +4 (Master 1)</option>
                  <option value="bac+5">Bac +5 (Master 2 / Ingénieur)</option>
                </select>
                {errors.level && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.level.message}</p>}
              </div>

            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-xs font-bold uppercase tracking-wider rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-5 rounded-lg bg-slate-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 active:scale-[0.99] transition-all disabled:opacity-40 flex items-center justify-center gap-2 dark:bg-zinc-50 dark:text-zinc-950"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}