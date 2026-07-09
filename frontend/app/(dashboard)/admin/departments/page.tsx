"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { departmentService } from "@/services/departments";
import { Department } from "@/types/department";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers, Plus, Trash2, Edit2, Loader2, RefreshCw } from "lucide-react";

const departmentSchema = z.object({
  name: z
    .string()
    .min(3, "Department name must contain at least 3 characters")
    .max(50, "Department name cannot exceed 50 characters")
    .regex(/^[a-zA-Z0-9\s&-_()]+$/, "Name contains unauthorized characters"),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<Department | null>(null);
  const [processing, setProcessing] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Department | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "" },
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await departmentService.getAll();
      setDepartments(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Synchronization error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEditInit = (dept: Department) => {
    setEditingItem(dept);
    setValue("name", dept.name, { shouldValidate: true });
  };

  const handleCancel = () => {
    setEditingItem(null);
    reset({ name: "" });
  };

  const onSubmitForm = async (data: DepartmentFormValues) => {
    setProcessing(true);
    try {
      if (editingItem) {
        await departmentService.update(editingItem.id, data.name);
        toast.success("Department modified", {
          description: `Department was successfully renamed to "${data.name}".`,
        });
      } else {
        await departmentService.create(data.name);
        toast.success("Department created", {
          description: `"${data.name}" was added to active departments.`,
        });
      }
      handleCancel();
      loadData();
    } catch (err) {
      toast.error("Save error");
    } finally {
      setProcessing(false);
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await departmentService.delete(itemToDelete.id);
      toast.success("Department deleted");
      setItemToDelete(null);
      loadData();
    } catch (err) {
      toast.error("Deletion impossible", {
        description: "Administrative elements depend on this department.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto w-full animate-in fade-in duration-200 text-foreground">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
            Department Management
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage administrative branches and academic department nodes.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
        <div className="lg:col-span-4">
          <Card className="shadow-sm border-border bg-card">
            <CardHeader className="space-y-1">
              <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                {editingItem ? "Edit Department" : "Add Department"}
              </CardTitle>
              <CardDescription className="text-xs">
                Configure global identification parameters for the node registry.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Department Name
                  </Label>
                  <Input
                    type="text"
                    {...register("name")}
                    placeholder="e.g., Sciences Mathématiques"
                    className={`h-10 text-xs bg-background border-input focus-visible:ring-indigo-500 dark:focus-visible:ring-indigo-400 ${
                      errors.name ? "border-destructive focus-visible:ring-destructive" : ""
                    }`}
                    disabled={processing}
                  />
                  {errors.name && (
                    <span className="text-[11px] font-medium text-destructive animate-in fade-in slide-in-from-top-1 block">
                      {errors.name.message}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    type="submit"
                    disabled={processing}
                    className="flex-1 h-9 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    {processing ? "Saving..." : "Save"}
                  </Button>
                  {editingItem && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="h-9 text-xs font-bold border-input bg-background hover:bg-accent hover:text-accent-foreground transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <Card className="shadow-sm border-border bg-card min-h-[350px]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b border-border">
              <div className="space-y-1">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Active Departments ({departments.length})
                </CardTitle>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={loadData}
                disabled={loading}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="h-5 w-5 text-indigo-500 dark:text-indigo-400 animate-spin mb-2" />
                  <p className="text-[11px] text-muted-foreground">Loading departments...</p>
                </div>
              ) : departments.length === 0 ? (
                <div className="flex items-center justify-center py-20 border border-dashed border-border rounded-xl">
                  <p className="text-xs text-muted-foreground text-center">No department found in the system.</p>
                </div>
              ) : (
                <div className="divide-y divide-border max-h-[500px] overflow-y-auto pr-1 rounded-md border border-border bg-background">
                  {departments.map((dept) => (
                    <div
                      key={dept.id}
                      className="flex items-center justify-between px-4 py-3.5 group hover:bg-accent/40 transition-colors"
                    >
                      <span className="text-xs font-semibold text-foreground group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                        {dept.name}
                      </span>
                      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEditInit(dept)}
                          className="h-8 w-8 text-muted-foreground hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-accent cursor-pointer transition-colors"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setItemToDelete(dept)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <AlertDialog open={itemToDelete !== null} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <AlertDialogContent className="sm:max-w-[420px] bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-bold text-foreground">
              Confirm deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed">
              Are you sure you want to delete the department <strong className="text-foreground">"{itemToDelete?.name}"</strong> ? This action is final.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2">
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-9 text-xs font-semibold border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={isDeleting}
              className="h-9 text-xs font-semibold bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer border-none"
            >
              {isDeleting ? "Deleting..." : "Delete permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}