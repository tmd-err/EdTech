"use client";

interface ExamProgressBarProps {
    progress: number;
}

export default function ExamProgressBar({ progress }: ExamProgressBarProps) {
    return (
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
            <div
                className="h-full rounded-full bg-zinc-900 dark:bg-zinc-400 transition-all duration-500 ease-out"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
        </div>
    );
}