"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, ExternalLink, RefreshCw, BarChart2 } from "lucide-react";
import { ExamService } from "@/services/exams";
import { ExamEntity } from "@/types/exams";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300",
  published: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  open: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  closed: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export default function TeacherExamsPage() {
  const [exams, setExams] = useState<ExamEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchExams = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ExamService.list();
      setExams(response.data ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load exams.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleDelete = async (exam: ExamEntity) => {
    if (exam.status !== "draft") return;
    if (!confirm(`Delete "${exam.title}"? This cannot be undone.`)) return;

    try {
      await ExamService.remove(exam.id);
      await fetchExams();
    } catch (err: any) {
      alert(err.message || "Failed to delete exam.");
    }
  };

  const handleTogglePublish = async (exam: ExamEntity) => {
    if (!["draft", "published"].includes(exam.status)) return;

    try {
      await ExamService.togglePublish(exam.id);
      await fetchExams();
    } catch (err: any) {
      alert(err.message || "Failed to update publish status.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            My Exams
          </h1>
          <p className="text-xs text-slate-500">
            Create, publish, and manage your examination content.
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={fetchExams}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/teacher/exams/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-2 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            New Exam
          </Link>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading exams...</p>
      ) : exams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 p-10 text-center">
          <p className="text-sm text-slate-500">No exams yet.</p>
          <Link
            href="/teacher/exams/create"
            className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            Create your first exam
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900 dark:text-zinc-50">
                      {exam.title}
                    </h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[exam.status]}`}
                    >
                      {exam.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {exam.subject?.name ?? `Subject #${exam.subject_id}`} ·{" "}
                    {exam.department?.name ?? `Dept #${exam.department_id}`} ·{" "}
                    {exam.duration} min · {exam.questions_count ?? 0} questions
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/teacher/exams/${exam.id}/builder`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Builder
                  </Link>

                  {exam.status !== "draft" && (
                    <Link
                      href={`/teacher/exams/${exam.id}/analytics`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 text-blue-600 dark:text-blue-400"
                    >
                      <BarChart2 className="h-3.5 w-3.5" />
                      Analyses
                    </Link>
                  )}

                  {["draft", "published"].includes(exam.status) && (
                    <button
                      onClick={() => handleTogglePublish(exam)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900"
                    >
                      {exam.status === "draft" ? "Publish" : "Unpublish"}
                    </button>
                  )}

                  {exam.status === "draft" && (
                    <button
                      onClick={() => handleDelete(exam)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
