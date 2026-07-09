"use client";

import { Question } from "@/types/attempt";
import { cn } from "@/lib/utils";
import { Circle, Square, Layers } from "lucide-react";

interface QuestionCardProps {
  question: Question;
  selectedChoiceIds: number[];
  onSelect: (questionId: number, choiceId: number, isSelected: boolean) => void;
  questionNumber?: number;
  totalQuestions?: number;
}

export default function QuestionCard({
  question,
  selectedChoiceIds,
  onSelect,
  questionNumber = 1,
  totalQuestions = 1,
}: QuestionCardProps) {
  const isMultiple = question.multiple_choices;

  return (
    <div className="p-5 space-y-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700">
              Question {questionNumber}
              <span className="text-slate-400 dark:text-zinc-500">
                / {totalQuestions}
              </span>
            </span>
            {isMultiple && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-zinc-700">
                <Layers className="h-3 w-3" />
                Choix multiples
              </span>
            )}
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700">
            {question.points} pt{question.points > 1 ? "s" : ""}
          </span>
        </div>
        <p className="text-base font-medium text-slate-900 dark:text-zinc-50 leading-relaxed">
          {question.content}
        </p>
      </div>

      <div className="h-px bg-slate-100 dark:bg-zinc-800" />

      <div className="space-y-2">
        {question.choices.map((choice, index) => {
          const isChecked = selectedChoiceIds.includes(choice.id);
          const label = String.fromCharCode(65 + index); // A, B, C...

          return (
            <label
              key={choice.id}
              htmlFor={`choice-${choice.id}`}
              className={cn(
                "flex items-center gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors duration-150 group",
                isChecked
                  ? "border-slate-300 dark:border-zinc-600 bg-slate-50 dark:bg-zinc-800/50"
                  : "border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900/50"
              )}
            >
              <input
                type={isMultiple ? "checkbox" : "radio"}
                id={`choice-${choice.id}`}
                name={`question-${question.id}`}
                value={choice.id}
                checked={isChecked}
                onChange={(e) =>
                  onSelect(question.id, choice.id, e.target.checked)
                }
                className="sr-only"
              />

              <span
                className={cn(
                  "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-colors duration-150",
                  isChecked
                    ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                    : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 group-hover:bg-slate-200 dark:group-hover:bg-zinc-700"
                )}
              >
                {label}
              </span>

              {isMultiple ? (
                <Square
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors duration-150",
                    isChecked
                      ? "text-zinc-900 dark:text-zinc-50"
                      : "text-slate-300 dark:text-zinc-600 group-hover:text-slate-400 dark:group-hover:text-zinc-500"
                  )}
                />
              ) : (
                <Circle
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors duration-150",
                    isChecked
                      ? "text-zinc-900 dark:text-zinc-50 fill-zinc-900 dark:fill-zinc-50"
                      : "text-slate-300 dark:text-zinc-600 group-hover:text-slate-400 dark:group-hover:text-zinc-500"
                  )}
                />
              )}

              <span
                className={cn(
                  "text-sm leading-relaxed transition-colors duration-150 flex-1",
                  isChecked
                    ? "text-slate-900 dark:text-zinc-50 font-medium"
                    : "text-slate-600 dark:text-zinc-400 group-hover:text-slate-800 dark:group-hover:text-zinc-300"
                )}
              >
                {choice.content}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}