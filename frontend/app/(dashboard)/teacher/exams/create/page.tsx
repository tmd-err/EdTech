"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExamService } from "@/services/exams";
import { CreateExamPayload, ExamLevel, ExamType, NamedEntity } from "@/types/exams";

const LEVELS: ExamLevel[] = ["bac+1", "bac+2", "bac+3", "bac+4", "bac+5"];
const TYPES: ExamType[] = ["normal", "rattrapage"];

function toDatetimeLocalValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function CreateExamPage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<NamedEntity[]>([]);
  const [departments, setDepartments] = useState<NamedEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setHours(dayAfter.getHours() + 2);

  const [form, setForm] = useState<CreateExamPayload>({
    title: "",
    level: "bac+2",
    duration: 60,
    total_score: 20,
    passing_score: 10,
    max_attempts: 1,
    starts_at: toDatetimeLocalValue(tomorrow),
    ends_at: toDatetimeLocalValue(dayAfter),
    type: "normal",
    subject_id: 0,
    department_id: 0,
  });

  useEffect(() => {
    async function loadReferences() {
      try {
        const [subjectsRes, departmentsRes] = await Promise.all([
          ExamService.getSubjects(),
          ExamService.getDepartments(),
        ]);
        const subjectList = subjectsRes.data ?? [];
        const departmentList = departmentsRes.data ?? [];
        setSubjects(subjectList);
        setDepartments(departmentList);
        setForm((prev) => ({
          ...prev,
          subject_id: subjectList[0]?.id ?? 0,
          department_id: departmentList[0]?.id ?? 0,
        }));
      } catch (err: any) {
        setError(err.message || "Failed to load subjects and departments.");
      }
    }

    loadReferences();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await ExamService.create({
        ...form,
        starts_at: form.starts_at,
        ends_at: form.ends_at,
      });
      const examId = response.data?.id;
      if (examId) {
        router.push(`/teacher/exams/${examId}/builder`);
      } else {
        router.push("/teacher/exams");
      }
    } catch (err: any) {
      setError(err.message || "Failed to create exam.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="border-b border-slate-100 dark:border-zinc-900 pb-5">
        <Link
          href="/teacher/exams"
          className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-zinc-300"
        >
          ← Back to exams
        </Link>
        <h1 className="mt-2 text-xl font-bold text-slate-900 dark:text-zinc-50">
          Create Exam
        </h1>
        <p className="text-xs text-slate-500">
          Set up the exam shell, then add questions in the builder.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6">
        {error && <p className="text-sm text-red-600">{error}</p>}

        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-600">Title</span>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            placeholder="Algebra Midterm"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Subject</span>
            <select
              required
              value={form.subject_id}
              onChange={(e) =>
                setForm({ ...form, subject_id: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Department</span>
            <select
              required
              value={form.department_id}
              onChange={(e) =>
                setForm({ ...form, department_id: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Level</span>
            <select
              value={form.level}
              onChange={(e) =>
                setForm({ ...form, level: e.target.value as ExamLevel })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Type</span>
            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as ExamType })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Duration (min)</span>
            <input
              type="number"
              min={5}
              max={300}
              required
              value={form.duration}
              onChange={(e) =>
                setForm({ ...form, duration: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Total score</span>
            <input
              type="number"
              min={0}
              step="0.5"
              required
              value={form.total_score}
              onChange={(e) =>
                setForm({ ...form, total_score: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Passing score</span>
            <input
              type="number"
              min={0}
              step="0.5"
              required
              value={form.passing_score}
              onChange={(e) =>
                setForm({ ...form, passing_score: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Max attempts</span>
            <input
              type="number"
              min={1}
              max={10}
              required
              value={form.max_attempts}
              onChange={(e) =>
                setForm({ ...form, max_attempts: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Starts at</span>
            <input
              type="datetime-local"
              required
              value={form.starts_at}
              onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600">Ends at</span>
            <input
              type="datetime-local"
              required
              value={form.ends_at}
              onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-bold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
        >
          {loading ? "Creating..." : "Create & open builder"}
        </button>
      </form>
    </div>
  );
}