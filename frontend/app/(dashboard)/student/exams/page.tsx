"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BookOpen,
  Loader2,
  Clock,
  CalendarDays,
  PlayCircle,
  Lock,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { StudentExamService } from "@/services/student-exams";
import { AvailableExam } from "@/types/attempt";

const STATUS_STYLES: Record<string, string> = {
  active:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50",
  future:
    "bg-sky-50 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300 border-sky-200 dark:border-sky-800/50",
  past:
    "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300 border-rose-200 dark:border-rose-800/50",
};

export default function AvailableExamsPage() {
  const router = useRouter();
  const [availableExams, setAvailableExams] = useState<AvailableExam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await StudentExamService.getAvailable();
        if (response && response.success) {
          setAvailableExams(response.data);
        } else if (Array.isArray(response)) {
          setAvailableExams(response as unknown as AvailableExam[]);
        }
      } catch (error) {
        console.error("Loading error:", error);
        toast.error("Unable to load available exams.");
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  const isUrgent = (endDate: string): boolean => {
    const diff = new Date(endDate).getTime() - new Date().getTime();
    return diff > 0 && diff < 24 * 60 * 60 * 1000;
  };

  const getExamStatus = (exam: AvailableExam) => {
    const now = new Date();
    const start = new Date(exam.starts_at);
    const end = new Date(exam.ends_at);

    if (now >= start && now <= end) {
      return { status: "active", label: "Available", icon: PlayCircle };
    } else if (now < start) {
      return { status: "future", label: "Upcoming", icon: Lock };
    } else {
      return { status: "past", label: "Closed", icon: CheckCircle2 };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-zinc-900 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            My Exams
          </h1>
          <p className="text-sm text-slate-500">
            Available, upcoming, and closed examinations.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading exams...</p>
      ) : availableExams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 p-10 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-300 dark:text-zinc-700 mb-3" />
          <p className="text-sm text-slate-500">
            You have no exams available at the moment.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {availableExams.map((exam) => {
            const urgent = isUrgent(exam.ends_at);
            const { status, label, icon: StatusIcon } = getExamStatus(exam);
            const isActive = status === "active";
            const isFuture = status === "future";
            const isPast = status === "past";

            return (
              <div
                key={exam.id}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {exam.level && (
                        <span className="rounded-full bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 px-2 py-0.5 text-[10px] uppercase tracking-wide border border-slate-200 dark:border-zinc-700">
                          {exam.level}
                        </span>
                      )}
                      {exam.type === "rattrapage" && (
                        <span className="rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300 px-2 py-0.5 text-[10px] uppercase tracking-wide border border-amber-200 dark:border-amber-800/50">
                          <RefreshCw className="h-3 w-3 inline mr-1" />
                          Retake
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide border ${STATUS_STYLES[status]}`}
                      >
                        {label}
                      </span>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                      {exam.total_score} pts
                    </span>
                  </div>

                  <h2 className="font-semibold text-slate-900 dark:text-zinc-50">
                    {exam.title}
                  </h2>

                  <div className="space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {exam.duration} min
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Opens: {new Date(exam.starts_at).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CalendarDays
                        className={`h-3.5 w-3.5 ${urgent && isActive ? "text-amber-600 dark:text-amber-400" : ""
                          }`}
                      />
                      <span
                        className={
                          urgent && isActive
                            ? "text-amber-600 dark:text-amber-400 font-semibold"
                            : ""
                        }
                      >
                        Closes: {new Date(exam.ends_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800">
                  <button
                    onClick={() => {
                      if (isActive) {
                        router.push(`/student/exams/${exam.id}/take`);
                      } else if (isFuture) {
                        toast.info(
                          `This exam will open on ${new Date(exam.starts_at).toLocaleString()}`
                        );
                      } else {
                        toast.info("This exam has ended.");
                      }
                    }}
                    disabled={!isActive}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors
                      ${isActive
                        ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                        : "bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500 cursor-not-allowed"
                      }
                    `}
                  >
                    <StatusIcon className="h-4 w-4" />
                    {isActive
                      ? "Start Exam"
                      : isFuture
                        ? `Opens ${new Date(exam.starts_at).toLocaleDateString()}`
                        : "Exam Closed"}
                  </button>

                  {isFuture && (
                    <p className="text-xs text-slate-500 text-center mt-2">
                      Available from{" "}
                      {new Date(exam.starts_at).toLocaleString()}
                    </p>
                  )}
                  {isPast && (
                    <p className="text-xs text-slate-500 text-center mt-2">
                      This exam is no longer available.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}