"use client";

import { Check, Loader2, CloudOff } from "lucide-react";

interface AutoSaveIndicatorProps {
  isSaving: boolean;
  lastSaved: Date | null;
}

export default function AutoSaveIndicator({ isSaving, lastSaved }: AutoSaveIndicatorProps) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400">
      {isSaving ? (
        <>
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Sauvegarde...</span>
        </>
      ) : lastSaved ? (
        <>
          <Check className="h-3 w-3" />
          <span className="hidden sm:inline">
            {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
          <span className="sm:hidden">Sauvegardé</span>
        </>
      ) : (
        <>
          <CloudOff className="h-3 w-3" />
          <span>Non sauvegardé</span>
        </>
      )}
    </span>
  );
}