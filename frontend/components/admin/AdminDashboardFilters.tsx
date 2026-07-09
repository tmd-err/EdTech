"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { SearchIcon, SlidersHorizontalIcon, RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { departmentService } from "@/services/departments"
import { Department } from "@/types/department"

interface AdminFilters {
  department_id?: string;
  student_name?: string;
  level?: string;
  is_active?: string;
  role?: string;
}

interface AdminDashboardFiltersProps {
  onFiltersChange: (filters: AdminFilters) => void;
}

export function AdminDashboardFilters({ onFiltersChange }: AdminDashboardFiltersProps) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [filters, setFilters] = useState<AdminFilters>({
    department_id: "",
    student_name: "",
    level: "",
    is_active: "",
    role: "",
  })

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const data = await departmentService.getAll()
        setDepartments(data)
      } catch (err) {
        console.error("Failed to fetch departments in filters:", err)
      }
    }
    fetchDepts()
  }, [])

  const handleSelectChange = (key: keyof AdminFilters, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const newFilters = { ...filters, student_name: value }
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handleReset = () => {
    const resetFilters = {
      department_id: "",
      student_name: "",
      level: "",
      is_active: "",
      role: "",
    }
    setFilters(resetFilters)
    onFiltersChange(resetFilters)
  }

  return (
    <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-4 space-y-3 transition-colors duration-200">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-900 pb-2">
        <div className="flex items-center gap-2 text-slate-800 dark:text-zinc-100 font-semibold text-sm">
          <SlidersHorizontalIcon className="h-4 w-4" />
          <span>Filtres de recherche avancés</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-8 px-2 text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 text-xs gap-1 font-medium"
        >
          <RotateCcwIcon className="h-3 w-3" />
          Réinitialiser
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Name Search */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Nom de l'étudiant / ID</label>
          <div className="relative">
            <Input
              placeholder="Rechercher par nom..."
              value={filters.student_name}
              onChange={handleSearchChange}
              className="pl-8 text-xs h-9 bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50"
            />
            <SearchIcon className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-zinc-500" />
          </div>
        </div>

        {/* Department select */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Department</label>
          <select
            value={filters.department_id}
            onChange={(e) => handleSelectChange("department_id", e.target.value)}
            className="w-full text-xs h-9 rounded-md bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 px-2.5 outline-none focus:ring-1 focus:ring-slate-300 dark:focus:ring-zinc-700"
          >
            <option value="">Tous les départements</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        {/* Level Select */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Niveau (Promotion)</label>
          <select
            value={filters.level}
            onChange={(e) => handleSelectChange("level", e.target.value)}
            className="w-full text-xs h-9 rounded-md bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 px-2.5 outline-none focus:ring-1 focus:ring-slate-300 dark:focus:ring-zinc-700"
          >
            <option value="">Tous les niveaux</option>
            <option value="bac+1">Bac +1</option>
            <option value="bac+2">Bac +2</option>
            <option value="bac+3">Bac +3</option>
            <option value="bac+4">Bac +4</option>
            <option value="bac+5">Bac +5</option>
          </select>
        </div>

        {/* Status Select */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Statut du Compte</label>
          <select
            value={filters.is_active}
            onChange={(e) => handleSelectChange("is_active", e.target.value)}
            className="w-full text-xs h-9 rounded-md bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 px-2.5 outline-none focus:ring-1 focus:ring-slate-300 dark:focus:ring-zinc-700"
          >
            <option value="">Tous les statuts</option>
            <option value="1">Actif</option>
            <option value="0">Inactif</option>
          </select>
        </div>

        {/* Role Select */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Rôle</label>
          <select
            value={filters.role}
            onChange={(e) => handleSelectChange("role", e.target.value)}
            className="w-full text-xs h-9 rounded-md bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-50 px-2.5 outline-none focus:ring-1 focus:ring-slate-300 dark:focus:ring-zinc-700"
          >
            <option value="">Tous les rôles</option>
            <option value="admin">Administrateur</option>
            <option value="teacher">Enseignant</option>
            <option value="student">Étudiant</option>
          </select>
        </div>
      </div>
    </div>
  )
}
