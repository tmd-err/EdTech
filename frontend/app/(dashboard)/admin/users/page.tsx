"use client";

import React, { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { UserService } from "@/services/users";
import { UserEntity } from "@/types/users";
import UserTable from "@/components/admin/UserTable";
import UpdateUserModal from "@/components/admin/UpdateUserModal";
import CreateUserForm from "@/components/admin/CreateUserForm";
import { departmentService } from "@/services/departments";
import { Department } from "@/types/department";
import { useSearchParams } from "next/navigation";
import { Plus, X, AlertTriangle, Search, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"; 
import { toast } from "sonner";

function AdminUsersContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams?.get("q") || "";

  const [users, setUsers] = useState<UserEntity[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");
  const [levelFilter, setLevelFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>(initialQ);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(initialQ);
  
  const [departments, setDepartments] = useState<Department[]>([]);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const [selectedUser, setSelectedUser] = useState<UserEntity | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [statusConfirm, setStatusConfirm] = useState<{ isOpen: boolean; userId: number | null; currentStatus: string | null }>({
    isOpen: false,
    userId: null,
    currentStatus: null
  });

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Load departments list for filter dropdown
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const data = await departmentService.getAll();
        setDepartments(data);
      } catch (err) {
        console.error("Failed to load departments in users list", err);
      }
    };
    fetchDepts();
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await UserService.getPaginatedList({
        role: roleFilter || undefined,
        department_id: departmentFilter || undefined,
        level: levelFilter || undefined,
        status: statusFilter || undefined,
        q: debouncedSearchQuery || undefined,
      });
      if (response && typeof response === "object" && Array.isArray((response as any).data)) {
        setUsers((response as any).data);
      } else if (Array.isArray(response)) {
        setUsers(response);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Impossible de charger l'annuaire des utilisateurs.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, departmentFilter, levelFilter, statusFilter, debouncedSearchQuery]);

  useEffect(() => {
    fetchUsers();
    setCurrentPage(1);
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users;
  }, [users]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;

  const paginatedUsers = useMemo(() => {
    const offset = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(offset, offset + itemsPerPage);
  }, [filteredUsers, currentPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const initiateToggleStatus = (userId: number, currentStatus: string) => {
    setStatusConfirm({
      isOpen: true,
      userId,
      currentStatus
    });
  };

  const executeToggleStatus = async () => {
    const { userId, currentStatus } = statusConfirm;
    if (userId === null || !currentStatus) return;

    setStatusConfirm({ isOpen: false, userId: null, currentStatus: null });

    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    const executionContext = currentStatus === "active" ? "Désactivation" : "Activation";
    
    toast.promise(UserService.toggleStatus(userId), {
      loading: `${executionContext} du compte utilisateur...`,
      success: () => {
        setUsers((prevUsers) =>
          prevUsers.map((userItem) => {
            if (userItem.id === userId) {
              return { ...userItem, status: nextStatus };
            }
            return userItem;
          })
        );
        return `The user status has been successfully updated.`;
      },
      error: (err) => {
        console.error(err);
        return `Erreur lors de la modification du statut du compte.`;
      }
    });
  };

  const handleOpenEdit = (user: UserEntity) => {
    setSelectedUser(user);
    setIsEditOpen(true);
  };

  const handleFormSuccess = (message: string) => {
    fetchUsers();   
    setIsCreateOpen(false);  
    toast.success(message || "User account configured and saved.");
  };

  const handleResetFilters = () => {
    setRoleFilter("");
    setDepartmentFilter("");
    setLevelFilter("");
    setStatusFilter("");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">User Security Directory</h1>
          <p className="text-xs text-slate-500 font-medium">Administrate and coordinate institutional system access parameters.</p>
        </div>
        
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-1.5 h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-4 text-xs font-bold transition-all active:scale-[0.98] shadow dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 cursor-pointer self-end sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          Provision User
        </button>
      </div>

      {/* Advanced Filtering Area */}
      <div className="bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl p-4 space-y-3 transition-colors duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-900 pb-2">
          <span className="text-slate-800 dark:text-zinc-100 font-bold text-xs">Filtres de recherche et de statut</span>
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-zinc-50 text-[10px] font-bold"
          >
            <RotateCcw className="h-3 w-3" />
            Réinitialiser
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Text Search */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">Rechercher</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
              <input
                type="text"
                placeholder="Nom ou email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 h-9 text-xs rounded-lg border border-slate-200 bg-slate-50 outline-none focus:border-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-100 transition-all text-slate-900 dark:text-zinc-50 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
              />
            </div>
          </div>

          {/* Role Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">Rôle</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 h-9 text-xs dark:border-zinc-800 dark:bg-zinc-900 outline-none focus:border-slate-900 dark:focus:border-zinc-100 bg-slate-50 cursor-pointer text-slate-900 dark:text-zinc-50"
            >
              <option value="">Tous les rôles</option>
              <option value="admin">Administrateur</option>
              <option value="teacher">Enseignant</option>
              <option value="student">Étudiant</option>
            </select>
          </div>

          {/* Department Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 h-9 text-xs dark:border-zinc-800 dark:bg-zinc-900 outline-none focus:border-slate-900 dark:focus:border-zinc-100 bg-slate-50 cursor-pointer text-slate-900 dark:text-zinc-50"
            >
              <option value="">Toutes les filières</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">Niveau</label>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 h-9 text-xs dark:border-zinc-800 dark:bg-zinc-900 outline-none focus:border-slate-900 dark:focus:border-zinc-100 bg-slate-50 cursor-pointer text-slate-900 dark:text-zinc-50"
            >
              <option value="">Tous les niveaux</option>
              <option value="bac+1">Bac +1</option>
              <option value="bac+2">Bac +2</option>
              <option value="bac+3">Bac +3</option>
              <option value="bac+4">Bac +4</option>
              <option value="bac+5">Bac +5</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400">Statut du compte</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 h-9 text-xs dark:border-zinc-800 dark:bg-zinc-900 outline-none focus:border-slate-900 dark:focus:border-zinc-100 bg-slate-50 cursor-pointer text-slate-900 dark:text-zinc-50"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      <UserTable 
        users={paginatedUsers} 
        loading={loading} 
        onToggleStatus={initiateToggleStatus}
        onEdit={handleOpenEdit}
      />

      {!loading && filteredUsers.length > 0 && (
        <div className="flex items-center justify-between px-2 py-1">
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
            Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredUsers.length)} to{" "}
            {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 disabled:opacity-40 transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                className={`h-8 w-8 rounded-md text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                  currentPage === pageNumber
                    ? "bg-slate-900 border-slate-900 text-white dark:bg-zinc-50 dark:border-zinc-50 dark:text-zinc-950"
                    : "border-slate-200 bg-white text-slate-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-900"
                }`}
              >
                {pageNumber}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 disabled:opacity-40 transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <UpdateUserModal
        isOpen={isEditOpen}
        user={selectedUser}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedUser(null);
        }}
        onUserUpdated={fetchUsers}
      />

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsCreateOpen(false)} />
          
          <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">Provision New System Account</h2>
              <button 
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-900 hover:text-slate-600 dark:hover:text-zinc-200 transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <CreateUserForm onSuccess={handleFormSuccess} />
          </div>
        </div>
      )}

      {statusConfirm.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="absolute inset-0" onClick={() => setStatusConfirm({ isOpen: false, userId: null, currentStatus: null })} />
          <div className="relative w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 z-10 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 mt-0.5">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50">Confirmer le changement de statut</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Êtes-vous sûr de vouloir {statusConfirm.currentStatus === "active" ? "désactiver" : "activer"} ce compte utilisateur ?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setStatusConfirm({ isOpen: false, userId: null, currentStatus: null })}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={executeToggleStatus}
                className={`h-8 px-3 rounded-lg text-white text-xs font-bold cursor-pointer transition-colors ${
                  statusConfirm.currentStatus === "active" ? "bg-rose-600 hover:bg-rose-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={
      <div className="space-y-6 max-w-[1600px] mx-auto">
        <div className="flex items-center justify-between">
          <div className="h-10 w-64 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          <div className="h-10 w-36 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
        </div>
        <div className="h-[200px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-6" />
        <div className="h-[300px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
      </div>
    }>
      <AdminUsersContent />
    </Suspense>
  );
}