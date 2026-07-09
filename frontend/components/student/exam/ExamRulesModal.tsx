"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Shield, Ban, AlertTriangle, GraduationCap } from "lucide-react";

interface ExamRulesModalProps {
    open: boolean;
    onAccept: () => void;
    examTitle: string;
}

export default function ExamRulesModal({
    open,
    onAccept,
    examTitle,
}: ExamRulesModalProps) {
    const [accepted, setAccepted] = useState(false);

    return (
        <Dialog open={open} onOpenChange={() => { }}>
            <DialogContent className="sm:max-w-2xl max-h-[92vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-xl rounded-xl gap-0">
                {/* Header */}
                <div className="px-6 pt-6 pb-5 border-b border-slate-100 dark:border-zinc-900 flex-shrink-0">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
                                <BookOpen className="h-5 w-5 text-slate-600 dark:text-zinc-400" />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                                    Règlement de l'examen
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                                    Lisez attentivement avant de commencer
                                </DialogDescription>
                            </div>
                        </div>

                        <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                            <GraduationCap className="h-4 w-4 text-slate-500 dark:text-zinc-400 shrink-0 mt-0.5" />
                            <span className="text-sm text-slate-800 dark:text-zinc-200 break-words">
                                {examTitle}
                            </span>
                        </div>
                    </DialogHeader>
                </div>

                <ScrollArea className="flex-1 px-6 py-5 max-h-[50vh]">
                    <div className="space-y-4 text-sm text-slate-700 dark:text-zinc-300">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <h4 className="font-semibold text-slate-900 dark:text-zinc-50">
                                    Conditions de passage
                                </h4>
                            </div>
                            <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-zinc-400 pl-2">
                                <li>Examen en plein écran obligatoire (toute sortie est enregistrée).</li>
                                <li>Durée limitée, chronomètre visible en haut.</li>
                                <li>Une seule tentative autorisée, sauf indication contraire.</li>
                            </ul>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Ban className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                <h4 className="font-semibold text-slate-900 dark:text-zinc-50">
                                    Comportements interdits
                                </h4>
                            </div>
                            <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-zinc-400 pl-2">
                                <li>Changer d’onglet ou de fenêtre</li>
                                <li>Utiliser Ctrl+C / Ctrl+V, clic droit, Ctrl+P</li>
                                <li>Quitter le plein écran</li>
                                <li>Capture d’écran</li>
                            </ul>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                                <h4 className="font-semibold text-slate-900 dark:text-zinc-50">
                                    Conséquences
                                </h4>
                            </div>
                            <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-zinc-400 pl-2">
                                <li>Après 1 alerte (sortie de plein écran ou changement d’onglet), soumission automatique.</li>
                                <li>Le non‑respect des règles peut entraîner l’annulation de la session.</li>
                            </ul>
                        </div>
                    </div>
                </ScrollArea>

                {/* Footer */}
                <div className="flex-shrink-0 px-6 py-4 border-t border-slate-100 dark:border-zinc-900 bg-slate-50/60 dark:bg-zinc-950/60">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <label
                            htmlFor="rules-accept"
                            className="flex items-center gap-2.5 cursor-pointer group"
                        >
                            <Checkbox
                                id="rules-accept"
                                checked={accepted}
                                onCheckedChange={(checked) => setAccepted(checked as boolean)}
                                className="h-4 w-4 rounded border-slate-300 dark:border-zinc-600 data-[state=checked]:bg-zinc-900 data-[state=checked]:border-zinc-900 dark:data-[state=checked]:bg-zinc-50 dark:data-[state=checked]:border-zinc-50"
                            />
                            <span className="text-sm font-medium text-slate-700 dark:text-zinc-300 group-hover:text-slate-900 dark:group-hover:text-zinc-100 transition-colors">
                                J'ai lu et j'accepte le règlement
                            </span>
                        </label>

                        <button
                            onClick={onAccept}
                            disabled={!accepted}
                            className="w-full sm:w-auto inline-flex items-center gap-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            <GraduationCap className="h-4 w-4" />
                            Accepter et commencer
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}