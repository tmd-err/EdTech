"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { AlertTriangle, ShieldAlert } from "lucide-react";

interface AntiCheatOverlayProps {
    flagCount: number;
    maxFlags: number;
    onReset: () => void;
}

export default function AntiCheatOverlay({
    flagCount,
    maxFlags,
    onReset,
}: AntiCheatOverlayProps) {
    const isFinalWarning = flagCount >= maxFlags;

    return (
        <Dialog open={true}>
            <DialogContent className="sm:max-w-md p-6 overflow-hidden bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-xl rounded-xl gap-0">
                <DialogHeader className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                            {isFinalWarning ? (
                                <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" />
                            ) : (
                                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            )}
                        </div>
                        <DialogTitle className="text-base font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                            {isFinalWarning
                                ? "Examen soumis automatiquement"
                                : `Avertissement ${flagCount}/${maxFlags}`}
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {isFinalWarning
                            ? "Vous avez quitté la page trop de fois. L'examen a été soumis automatiquement conformément au règlement."
                            : "Un changement d'onglet a été détecté. Si cela se répète, l'examen sera soumis automatiquement sans possibilité d'annulation."}
                    </DialogDescription>
                </DialogHeader>

                {!isFinalWarning && (
                    <div className="mt-4 space-y-4">
                        {/* Barres de progression */}
                        <div className="flex items-center gap-1.5">
                            {Array.from({ length: maxFlags }).map((_, i) => (
                                <div
                                    key={i}
                                    className={`h-2 flex-1 rounded-full transition-colors ${i < flagCount
                                            ? "bg-zinc-900 dark:bg-zinc-400"
                                            : "bg-slate-100 dark:bg-zinc-800"
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            onClick={onReset}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
                        >
                            Je comprends, continuer l'examen
                        </button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}