"use client";

import { useEffect, useState, useRef } from "react";
import { Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExamTimerProps {
  initialSeconds: number;
  onAutoSubmit: () => void;
}

export default function ExamTimer({ initialSeconds, onAutoSubmit }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const hasExpired = useRef(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      if (!hasExpired.current) {
        hasExpired.current = true;
        onAutoSubmit();
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!hasExpired.current) {
            hasExpired.current = true;
            onAutoSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onAutoSubmit, timeLeft]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const isUrgent = timeLeft <= 300 && timeLeft > 0;
  const isWarning = timeLeft <= 600 && timeLeft > 300;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium tabular-nums",
        "transition-colors duration-200",
        isUrgent
          ? "text-red-600 dark:text-red-400"
          : isWarning
          ? "text-amber-600 dark:text-amber-400"
          : "text-slate-500 dark:text-zinc-400"
      )}
    >
      {isUrgent ? (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Clock className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="font-mono tracking-wide">{formatTime(timeLeft)}</span>
    </div>
  );
}