"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, X, Check, Eye } from "lucide-react";
import { GradeService } from "@/services/grades";
import { ExamService } from "@/services/exams";
import { GradeAttempt, AttemptStatus } from "@/types/grades";
import { ExamEntity } from "@/types/exams";

const STATUS_STYLES: Record<AttemptStatus, string> = {
  in_progress: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  submitted: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  expired: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

function getResultLabel(attempt: GradeAttempt) {
  if (attempt.status !== "submitted" || attempt.score === null) {
    return attempt.status === "in_progress" ? "In progress" : "Expired";
  }
  const passing = attempt.exam?.passing_score ?? 0;
  return attempt.score >= passing ? "Passed" : "Failed";
}

function getResultStyle(attempt: GradeAttempt) {
  if (attempt.status !== "submitted" || attempt.score === null) {
    return "text-slate-500";
  }
  const passing = attempt.exam?.passing_score ?? 0;
  return attempt.score >= passing
    ? "text-green-600 dark:text-green-400"
    : "text-red-600 dark:text-red-400";
}

export default function TeacherGradesPage() {
  const [attempts, setAttempts] = useState<GradeAttempt[]>([]);
  const [exams, setExams] = useState<ExamEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [examFilter, setExamFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState<GradeAttempt | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchGrades = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await GradeService.list({
        exam_id: examFilter ? Number(examFilter) : undefined,
        status: (statusFilter as AttemptStatus) || undefined,
      });
      setAttempts(response.data ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load grades.");
    } finally {
      setLoading(false);
    }
  }, [examFilter, statusFilter]);

  useEffect(() => {
    ExamService.list()
      .then((res) => setExams(res.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  const openDetail = async (attempt: GradeAttempt) => {
    setDetailLoading(true);
    try {
      const response = await GradeService.get(attempt.id);
      setSelectedAttempt(response.data);
    } catch (err: any) {
      alert(err.message || "Failed to load attempt details.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Grade Tracking
          </h1>
          <p className="text-xs text-slate-500">
            View student submissions and scores for your exams.
          </p>
        </div>

        <button
          onClick={fetchGrades}
          className="inline-flex items-center gap-1.5 self-end rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="">All exams</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="in_progress">In progress</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-500">Loading grades...</p>
      ) : attempts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 p-10 text-center">
          <p className="text-sm text-slate-500">No student attempts found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-zinc-900 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Exam</th>
                <th className="px-4 py-3 font-semibold">Score</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Result</th>
                <th className="px-4 py-3 font-semibold">Submitted</th>
                <th className="px-4 py-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-900">
              {attempts.map((attempt) => (
                <tr key={attempt.id} className="bg-white dark:bg-zinc-950">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900 dark:text-zinc-50">
                      {attempt.user?.name ?? `User #${attempt.user_id}`}
                    </div>
                    <div className="text-xs text-slate-500">{attempt.user?.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{attempt.exam?.title ?? `Exam #${attempt.exam_id}`}</div>
                    <div className="text-xs text-slate-500">
                      {attempt.exam?.subject?.name ?? ""}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {attempt.score !== null ? (
                      <>
                        {attempt.score}
                        <span className="text-slate-400">
                          {" "}
                          / {attempt.exam?.total_score ?? "—"}
                        </span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLES[attempt.status]}`}
                    >
                      {attempt.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className={`px-4 py-3 font-medium ${getResultStyle(attempt)}`}>
                    {getResultLabel(attempt)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDate(attempt.submitted_at)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => openDetail(attempt)}
                      disabled={detailLoading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="absolute inset-0" onClick={() => setSelectedAttempt(null)} />
          <div className="relative z-10 w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-50">
                  Attempt Details
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedAttempt.user?.name} · {selectedAttempt.exam?.title}
                </p>
              </div>
              <button
                onClick={() => setSelectedAttempt(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 dark:bg-zinc-900 p-3">
                <span className="text-slate-500">Score</span>
                <p className="font-bold text-slate-900 dark:text-zinc-50">
                  {selectedAttempt.score ?? "—"} / {selectedAttempt.exam?.total_score}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-zinc-900 p-3">
                <span className="text-slate-500">Result</span>
                <p className={`font-bold ${getResultStyle(selectedAttempt)}`}>
                  {getResultLabel(selectedAttempt)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Answers
              </h3>
              {(selectedAttempt.answers ?? []).length === 0 ? (
                <p className="text-xs text-slate-500">No answers recorded yet.</p>
              ) : (
                (selectedAttempt.answers ?? []).map((answer, index) => {
                  const isCorrect = answer.choice?.is_correct ?? false;
                  return (
                    <div
                      key={answer.id}
                      className="rounded-lg border border-slate-100 dark:border-zinc-900 p-3"
                    >
                      <p className="text-sm font-medium text-slate-900 dark:text-zinc-50">
                        Q{index + 1}. {answer.question?.content}
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-xs">
                        {isCorrect ? (
                          <Check className="h-3.5 w-3.5 text-green-600" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-red-600" />
                        )}
                        <span className={isCorrect ? "text-green-700" : "text-red-700"}>
                          {answer.choice?.content ?? "No choice"}
                        </span>
                        <span className="text-slate-400">
                          ({answer.question?.points ?? 0} pt)
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
