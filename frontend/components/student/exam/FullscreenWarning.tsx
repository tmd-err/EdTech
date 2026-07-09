"use client";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { Maximize2, ShieldAlert } from "lucide-react";

interface FullscreenWarningProps {
    open: boolean;
    exitCount: number;
    maxExits: number;
    onReenter: () => void;
}

export default function FullscreenWarning({
    open,
    exitCount,
    maxExits,
    onReenter,
}: FullscreenWarningProps) {
    const isFinal = exitCount >= maxExits;

    return (
        <AlertDialog open={open}>
            <AlertDialogContent className="sm:max-w-md p-6 overflow-hidden bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-xl rounded-xl gap-0">
                <AlertDialogHeader className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                            {isFinal ? (
                                <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" />
                            ) : (
                                <Maximize2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            )}
                        </div>
                        <AlertDialogTitle className="text-base font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                            {isFinal
                                ? "Examen soumis automatiquement"
                                : `Alerte ${exitCount}/${maxExits} — Plein écran quitté`}
                        </AlertDialogTitle>
                    </div>
                    <AlertDialogDescription className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {isFinal
                            ? "Vous avez quitté le mode plein écran trop de fois. L'examen a été soumis automatiquement."
                            : "Vous avez quitté le mode plein écran. Veuillez le réactiver immédiatement pour continuer votre examen."}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {!isFinal && (
                    <div className="mt-4 space-y-4">
                        <div className="flex items-center gap-1.5">
                            {Array.from({ length: maxExits }).map((_, i) => (
                                <div
                                    key={i}
                                    className={`h-2 flex-1 rounded-full transition-colors ${i < exitCount
                                        ? "bg-zinc-900 dark:bg-zinc-400"
                                        : "bg-slate-100 dark:bg-zinc-800"
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            onClick={onReenter}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
                        >
                            <Maximize2 className="h-4 w-4" />
                            Réactiver le plein écran
                        </button>
                    </div>
                )}
            </AlertDialogContent>
        </AlertDialog>
    );
}