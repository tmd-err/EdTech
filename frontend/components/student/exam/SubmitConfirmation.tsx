"use client";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Send, AlertTriangle, CheckCircle2 } from "lucide-react";

interface SubmitConfirmationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    unansweredCount: number;
}

export default function SubmitConfirmation({
    open,
    onOpenChange,
    onConfirm,
    unansweredCount,
}: SubmitConfirmationProps) {
    const hasUnanswered = unansweredCount > 0;

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="sm:max-w-md p-6 overflow-hidden bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-xl rounded-xl gap-0">
                <AlertDialogHeader className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                            {hasUnanswered ? (
                                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            ) : (
                                <CheckCircle2 className="h-5 w-5 text-slate-600 dark:text-zinc-400" />
                            )}
                        </div>
                        <AlertDialogTitle className="text-base font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                            Confirmer la soumission
                        </AlertDialogTitle>
                    </div>

                    <AlertDialogDescription asChild>
                        <div className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed space-y-3">
                            {hasUnanswered ? (
                                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800">
                                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                    <p className="text-slate-700 dark:text-zinc-300 text-sm">
                                        <span className="font-semibold">
                                            {unansweredCount} question{unansweredCount > 1 ? "s" : ""}
                                        </span>{" "}
                                        n'ont pas été répondues. Vous ne pourrez plus modifier vos réponses après soumission.
                                    </p>
                                </div>
                            ) : (
                                <p>
                                    Toutes les questions ont été répondues. Êtes-vous sûr de vouloir soumettre votre examen ?
                                </p>
                            )}
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="mt-6 flex-col-reverse sm:flex-row gap-2 sm:gap-2">
                    <AlertDialogCancel className="mt-0 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 font-medium">
                        Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 font-bold gap-2 transition-colors"
                    >
                        <Send className="h-4 w-4" />
                        Soumettre l'examen
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}