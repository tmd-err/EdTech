"use client";

import { UserEntity } from "@/types/users";
import { Edit3, UserCheck, UserX } from "lucide-react"; 

interface UserTableProps {
  users: UserEntity[];
  loading: boolean;
  onToggleStatus: (userId: number, currentStatus: string) => void; 
  onEdit: (user: UserEntity) => void;                
}

export default function UserTable({ users = [], loading, onToggleStatus, onEdit }: UserTableProps) {
  if (loading) {
    return (
      <div className="w-full space-y-3 py-10 animate-pulse">
        <div className="h-10 bg-slate-100 dark:bg-zinc-900 rounded-lg w-full" />
        <div className="h-16 bg-slate-50 dark:bg-zinc-900/50 rounded-lg w-full" />
        <div className="h-16 bg-slate-50 dark:bg-zinc-900/50 rounded-lg w-full" />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
        <p className="text-sm text-slate-400 dark:text-zinc-500 font-medium">No system accounts found matching filters.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 dark:bg-zinc-900 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 border-b border-slate-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-4">User Details</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Niveau</th>
              <th className="px-6 py-4">Account Status</th>
              <th className="px-6 py-4">Provisioned Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-900 text-slate-700 dark:text-zinc-300">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 dark:text-zinc-50">{user.name}</span>
                    <span className="text-xs text-slate-400 dark:text-zinc-500">{user.email}</span>
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize ${
                    user.role === "teacher"
                      ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900"
                      : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900"
                  }`}>
                    {user.role}
                  </span>
                </td>

                <td className="px-6 py-4 font-medium text-slate-700 dark:text-zinc-300">
                  {user.role === "student" && user.department ? (
                    (user.department as any).name
                  ) : user.role === "student" ? (
                    <span className="text-slate-300 dark:text-zinc-700">—</span>
                  ) : (
                    <span className="text-xs text-slate-400 italic font-normal">Non applicable</span>
                  )}
                </td>

                <td className="px-6 py-4 font-medium uppercase text-slate-700 dark:text-zinc-300">
                  {user.role === "student" && user.level ? (
                    user.level
                  ) : user.role === "student" ? (
                    <span className="text-slate-300 dark:text-zinc-700">—</span>
                  ) : (
                    <span className="text-xs text-slate-400 italic font-normal">Non applicable</span>
                  )}
                </td>
                
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize select-none ${
                      user.status === "active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400"
                        : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400"
                    }`}
                  >
                    • {user.status}
                  </span>
                </td>
                
                <td className="px-6 py-4 text-xs text-slate-500 dark:text-zinc-400">
                  {new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </td>
                
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-3">
                    
                    <button
                      type="button"
                      onClick={() => onToggleStatus(user.id, user.status)}
                      title={user.status === "active" ? "Deactivate User Account" : "Activate User Account"}
                      className={`p-1 rounded transition-colors cursor-pointer border-none outline-none bg-transparent active:scale-90 ${
                        user.status === "active"
                          ? "text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300"
                          : "text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
                      }`}
                    >
                      {user.status === "active" ? (
                        <UserX className="h-4 w-4" />
                      ) : (
                        <UserCheck className="h-4 w-4" />
                      )}
                    </button>

                    <button 
                      type="button"
                      onClick={() => onEdit(user)}
                      title="Edit User Profile"
                      className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors cursor-pointer border-none outline-none bg-transparent active:scale-90"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}