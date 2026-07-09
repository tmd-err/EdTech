"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation"; 
import { apiFetch } from "@/lib/api"; 
import { downloadFile } from "@/lib/download"; // Importation de l'utilitaire
import { ArrowLeft, Trophy, AlertTriangle, Printer, Bot } from "lucide-react"; 
import { Button } from "@/components/ui/button"; 

export default function ExamResultsPage() {
  const params = useParams();
  const router = useRouter(); 
  const attemptId = params.id;

  const [attemptData, setAttemptData] = useState<any>(null);
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [alreadyHasFeedback, setAlreadyHasFeedback] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<Record<number, { text: string, loading: boolean }>>({});

  const handleAiExplain = async (questionId: number, studentChoiceId?: number) => {
    setAiExplanations(prev => ({ ...prev, [questionId]: { text: "", loading: true } }));
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/student/attempts/${attemptId}/ai-feedback/${questionId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ student_choice_id: studentChoiceId })
      });
      const data = await response.json();
      if (!response.ok || data.status === "error") throw new Error(data.message || "Failed to fetch AI feedback");
      
      setAiExplanations(prev => ({ ...prev, [questionId]: { text: data.feedback, loading: false } }));
    } catch (err: any) {
      setAiExplanations(prev => ({ ...prev, [questionId]: { text: "Désolé, impossible de générer une explication pour le moment.", loading: false } }));
    }
  };

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await apiFetch(`/student/attempts/${attemptId}/results`, { method: "GET" });
        if (response && response.success) {
          setAttemptData(response.data);
          if (response.data.feedback) {
            setAlreadyHasFeedback(true);
            setFeedback(response.data.feedback.comment || "");
            setRating(response.data.feedback.rating || 0);
          }
        } else {
          toast.error("Failed to load exam results.");
        }
      } catch (error) {
        console.error(error);
        toast.error("An error occurred while fetching the data.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchResults();
  }, [attemptId]);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return toast.error("Please select a rating.");
    setIsSubmitting(true);
    try {
      const response = await apiFetch(`/student/attempts/${attemptId}/feedback`, {
        method: "POST", body: JSON.stringify({ comment: feedback, rating }),
      });
      if (response && response.success) {
        toast.success(alreadyHasFeedback ? "Feedback has been modified!" : "Feedback has been saved!", { position: "bottom-right" });
        setAlreadyHasFeedback(true); 
      } else {
        toast.error("Failed to submit feedback.");
      }
    } catch (error) {
      toast.error("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Déclencheur du téléchargement du rapport PDF individuel
  const handleExportIndividualPdf = async () => {
    if (!attemptData?.exam?.title) return;
    const filename = `rapport_${attemptData.exam.title.toLowerCase().replace(/\s+/g, "_")}.pdf`;
    await downloadFile(`/student/export/attempts/${attemptId}/pdf`, filename);
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading your results...</div>;
  if (!attemptData) return <div className="p-8 text-center text-destructive">Results not found.</div>;

  const isSuccess = attemptData.score >= (attemptData.exam?.passing_score || 10);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto p-4 md:p-8 font-sans">
      
      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={() => router.push('/student/results')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground pl-0 pb-2 cursor-pointer transition-colors">
          <ArrowLeft className="h-4 w-4" /> Retour aux résultats
        </Button>

        {/* NOUVEAU BOUTON D'EXPORT INDIVIDUEL */}
        <Button 
          variant="outline" 
          onClick={handleExportIndividualPdf}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Imprimer le rapport (PDF)
        </Button>
      </div>

      <div className="p-6 rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Exam Results: {attemptData.exam?.title || "Unknown Exam"}</h1>
          <p className="text-sm text-muted-foreground mt-1">Soumis le: {new Date(attemptData.submitted_at).toLocaleDateString("fr-FR")}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-full ${isSuccess ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20' : 'bg-rose-100 text-rose-600 dark:bg-rose-500/20'}`}>
            {isSuccess ? <Trophy className="h-8 w-8" /> : <AlertTriangle className="h-8 w-8" />}
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Score Final</p>
            <p className="text-4xl font-extrabold text-primary">
              {attemptData.score} <span className="text-xl text-muted-foreground font-normal">/ {attemptData.exam?.total_score || "-"}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight border-b pb-2">Correction Détaillée</h2>
        {attemptData.exam?.questions?.map((question: any, index: number) => {
          const answer = attemptData.answers?.find((a: any) => a.question_id === question.id);
          const studentChoice = question.choices?.find((c: any) => c.id === answer?.choice_id);
          const correctChoice = question.choices?.find((c: any) => c.is_correct);
          const isCorrect = answer ? studentChoice?.is_correct : false; 

          return (
            <div key={question.id} className={`p-5 rounded-lg border ${isCorrect ? 'border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10' : 'border-rose-500/30 bg-rose-500/5 dark:bg-rose-500/10'}`}>
              <p className="font-medium mb-4">
                <span className="text-muted-foreground mr-2 font-mono">Q{index + 1}.</span> 
                {question.content}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-3 rounded-md bg-background border border-border/50">
                  <span className="block text-muted-foreground text-[10px] uppercase tracking-wider mb-1 font-bold">Votre Réponse</span>
                  <span className={isCorrect ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-rose-700 dark:text-rose-400 font-semibold line-through opacity-80'}>
                    {studentChoice?.content || "Aucune réponse"}
                  </span>
                </div>
                
                {!isCorrect && (
                  <div className="p-3 rounded-md bg-background border border-emerald-500/30 shadow-sm">
                    <span className="block text-emerald-700 dark:text-emerald-500 text-[10px] uppercase tracking-wider mb-1 font-bold">Bonne Réponse</span>
                    <span className="font-semibold text-foreground">
                      {correctChoice?.content || "N/A"}
                    </span>
                  </div>
                )}
              </div>

              {!isCorrect && (
                <div className="mt-4">
                  {!aiExplanations[question.id] ? (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleAiExplain(question.id, studentChoice?.id)}
                      className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-indigo-900/50 dark:text-indigo-400 dark:hover:bg-indigo-900/20 text-xs font-bold gap-1.5"
                    >
                      <Bot className="h-3.5 w-3.5" /> Explique-moi avec l'IA
                    </Button>
                  ) : (
                    <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 dark:bg-indigo-950/20 dark:border-indigo-900/30">
                      <div className="flex items-start gap-3">
                        <div className="p-1.5 rounded-md bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 mt-0.5">
                          {aiExplanations[question.id].loading ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <Bot className="h-4 w-4" />
                          )}
                        </div>
                        <div className="flex-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {aiExplanations[question.id].loading ? (
                            <span className="animate-pulse opacity-70">L'IA analyse votre réponse...</span>
                          ) : (
                            aiExplanations[question.id].text
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-xl border bg-muted/30 mt-8">
        <h3 className="text-lg font-semibold mb-1">{alreadyHasFeedback ? "Modifier votre Feedback" : "Laisser un Feedback"}</h3>
        <p className="text-sm text-muted-foreground mb-6">Évaluez cet examen et partagez vos impressions.</p>
        <form onSubmit={handleFeedbackSubmit} className="space-y-4 max-w-2xl">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)} className={`p-1 transition-colors cursor-pointer ${rating >= star ? 'text-yellow-500' : 'text-muted-foreground hover:text-yellow-500/50'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill={rating >= star ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
              </button>
            ))}
            <span className="ml-3 text-sm font-medium">{rating > 0 ? `${rating} / 5` : ""}</span>
          </div>
          <textarea required className="w-full p-3 bg-background border border-border rounded-md focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm resize-none outline-none" rows={4} placeholder="Votre message..." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
          <button type="submit" disabled={isSubmitting || !feedback.trim() || rating === 0} className="bg-primary text-primary-foreground px-6 py-2 rounded-md hover:bg-primary/90 disabled:opacity-50 font-medium transition-colors cursor-pointer">
            {isSubmitting ? "Envoi..." : alreadyHasFeedback ? "Modifier le Feedback" : "Envoyer"}
          </button>
        </form>
      </div>

    </div>
  );
}