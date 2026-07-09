"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserService } from "@/services/users";
import { departmentService } from "@/services/departments"; 
import { createUserSchema, CreateUserPayload } from "@/types/users";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Department {
  id: number | string;
  name: string;
}

interface CreateUserFormProps {
  onSuccess: (message: string) => void;
}

export default function CreateUserForm({ onSuccess }: CreateUserFormProps) {
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [dbDepartments, setDbDepartments] = useState<Department[]>([]);
  const [loadingDepts, setLoadingDepts] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CreateUserPayload>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "student",
      department_id: "",
      level: null as any,
    },
  });

  const selectedRole = watch("role");
  const currentDeptId = watch("department_id");

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    if (selectedRole === "teacher") {
      setValue("department_id", null);
      setValue("level", null);
    }
  }, [selectedRole, setValue]);

  const onSubmit = async (data: CreateUserPayload) => {
    setGlobalError(null);

    toast.promise(UserService.createByAdmin(data), {
      loading: "Création du compte utilisateur en cours...",
      success: (response) => {
        const message = response?.message || "L'utilisateur a été créé avec succès !";
        onSuccess(message);
        return message;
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
        const systemMessage = error.message || "Une erreur est survenue lors de la création.";
        setGlobalError(systemMessage);
        return systemMessage;
      },
    });
  };

  return (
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
          placeholder="John Doe"
          className={`w-full h-10 rounded-lg border bg-transparent px-3 text-sm outline-none transition-all ${
            errors.name ? "border-rose-500 focus:border-rose-500" : "border-slate-200 focus:border-slate-900 dark:border-zinc-800"
          }`}
        />
        {errors.name && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.name.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Email Address</label>
        <input
          type="email"
          {...register("email")}
          placeholder="johndoe@institution.com"
          className={`w-full h-10 rounded-lg border bg-transparent px-3 text-sm outline-none transition-all ${
            errors.email ? "border-rose-500 focus:border-rose-500" : "border-slate-200 focus:border-slate-900 dark:border-zinc-800"
          }`}
        />
        {errors.email && <p className="text-[11px] font-medium text-rose-500 mt-0.5">{errors.email.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold uppercase text-slate-600 dark:text-zinc-400">Initial Password</label>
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
                <option value="">Chargement des filières...</option>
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

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 mt-4 rounded-lg bg-slate-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-slate-800 active:scale-[0.99] transition-all disabled:opacity-40 flex items-center justify-center gap-2 dark:bg-zinc-50 dark:text-zinc-950"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Provisioning Account...
          </>
        ) : (
          "Provision Core Account"
        )}
      </button>
    </form>
  );
}