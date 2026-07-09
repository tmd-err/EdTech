"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface QuestionNavigatorProps {
  totalQuestions: number;
  answeredQuestionIds: number[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export default function QuestionNavigator({
  totalQuestions,
  answeredQuestionIds,
  currentIndex,
  onSelect,
}: QuestionNavigatorProps) {
  return (
    <div className="flex items-center gap-1 flex-wrap justify-center">
      {Array.from({ length: totalQuestions }).map((_, idx) => {
        const questionId = idx + 1;
        const isAnswered = answeredQuestionIds.includes(questionId);
        const isActive = currentIndex === idx;

        return (
          <button
            key={idx}
            onClick={() => onSelect(idx)}
            title={`Question ${idx + 1}${isAnswered ? " — Répondue" : ""}`}
            className={cn(
              "relative w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950",
              isActive
                ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                : isAnswered
                ? "bg-slate-200 text-slate-700 dark:bg-zinc-700 dark:text-zinc-300 hover:bg-slate-300 dark:hover:bg-zinc-600"
                : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-700"
            )}
          >
            {isAnswered && !isActive ? (
              <Check className="h-3 w-3 stroke-[2]" />
            ) : (
              <span>{idx + 1}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}