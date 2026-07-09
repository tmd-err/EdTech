"use client";

import React from "react";

export function ProfileSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-zinc-900/50">
        <div className="h-16 w-16 bg-slate-200 dark:bg-zinc-800 rounded-full" />
        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-200 dark:bg-zinc-800 rounded" />
          <div className="h-3 w-48 bg-slate-100 dark:bg-zinc-900 rounded" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="h-3 w-16 bg-slate-200 dark:bg-zinc-800 rounded" />
          <div className="h-10 w-full bg-slate-100 dark:bg-zinc-900 rounded-lg border border-slate-200/60 dark:border-zinc-800/60" />
        </div>
        <div className="space-y-1.5">
          <div className="h-3 w-28 bg-slate-200 dark:bg-zinc-800 rounded" />
          <div className="h-10 w-full bg-slate-100 dark:bg-zinc-900 rounded-lg border border-slate-200/60 dark:border-zinc-800/60" />
        </div>
      </div>
    </div>
  );
}