"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { StudentExamService } from "@/services/student-exams";
import { useExamState } from "@/hooks/useExamState";
import { useExamTimer } from "@/hooks/useExamTimer";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useAntiCheat } from "@/hooks/useAntiCheat";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useExamRestrictions } from "@/hooks/useExamRestrictions";
import ExamTimer from "@/components/student/exam/ExamTimer";
import ExamProgressBar from "@/components/student/exam/ExamProgressBar";
import QuestionCard from "@/components/student/exam/QuestionCard";
import QuestionNavigator from "@/components/student/exam/QuestionNavigator";
import AutoSaveIndicator from "@/components/student/exam/AutoSaveIndicator";
import AntiCheatOverlay from "@/components/student/exam/AntiCheatOverlay";
import FullscreenWarning from "@/components/student/exam/FullscreenWarning";
import SubmitConfirmation from "@/components/student/exam/SubmitConfirmation";
import ExamRulesModal from "@/components/student/exam/ExamRulesModal";
import { Loader2, ChevronLeft, ChevronRight, Send } from "lucide-react";

export default function TakeExamPage() {
  const params = useParams();
  const router = useRouter();
  const examId = Number(params.id);

  const [showRules, setShowRules] = useState(true);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const {
    attempt,
    questions,
    answers,
    status,
    loading,
    setAttempt,
    setQuestions,
    setAnswer,
    setStatus,
    setLoading,
  } = useExamState();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const autoSubmitRef = useRef<(() => void) | null>(null);

  const { isFullscreen, exitCount, enterFullscreen, exitFullscreen } =
    useFullscreen({
      maxExits: 2,
      onExit: () => {
        if (status === "in_progress") {
          toast.warning(
            "Une sortie de plein écran a été détectée. Soumission automatique."
          );
          autoSubmitRef.current?.();
        }
      },
    });

  const { flagCount, isFlagged, resetFlags } = useAntiCheat({
    maxFlags: 2,
    onExceed: () => {
      if (status === "in_progress") {
        toast.warning(
          "Un changement d'onglet a été détecté. Soumission automatique."
        );
        autoSubmitRef.current?.();
      }
    },
  });

  useExamRestrictions({
    enabled: status === "in_progress" && isFullscreen,
    onViolation: (type) => {
      console.warn("Violation détectée:", type);
    },
  });

  const { isSaving, lastSaved, save } = useAutoSave({
    attemptId: attempt?.id ?? 0,
    answers,
    interval: 15000,
  });

  const handleAutoSubmit = useCallback(async () => {
    if (!attempt || status !== "in_progress") return;
    setStatus("submitting");

    try {
      await save(); // Ensure any pending answers are synced before submit
      const result = await StudentExamService.submitAttempt(attempt.id);
      toast.success(`Examen soumis ! Score: ${result.score}/${result.total_points}`);
      exitFullscreen();
      router.push(`/student/attempts/${attempt.id}/results`);
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la soumission");
      setStatus("in_progress");
    }
  }, [attempt, status, router, exitFullscreen, setStatus, save]);

  useEffect(() => {
    autoSubmitRef.current = handleAutoSubmit;
  }, [handleAutoSubmit]);

  const { remaining, isExpired } = useExamTimer({
    initialSeconds: attempt?.remaining_seconds ?? 0,
    onExpire: handleAutoSubmit,
  });

  const handleSelectAnswer = useCallback(
    async (
      questionId: number,
      choiceId: number,
      isSelected: boolean
    ) => {
      const currentQuestion = questions.find((q) => q.id === questionId);
      let newAnswer;
      if (currentQuestion?.multiple_choices) {
        newAnswer = {
          question_id: questionId,
          choice_id: isSelected ? choiceId : null,
        };
      } else {
        newAnswer = {
          question_id: questionId,
          choice_id: choiceId,
        };
      }

      setAnswer(questionId, newAnswer);

      const updatedAnswers = {
        ...answers,
        [questionId]: newAnswer,
      };

      await save(updatedAnswers);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        setShowSubmitConfirm(true);
      }
    },
    [questions, currentQuestionIndex, answers, setAnswer, save]
  );

  const startExam = useCallback(async () => {
    try {
      setLoading(true);

      let attemptId: number;
      try {
        const startRes = await StudentExamService.start(examId);
        attemptId = startRes.attempt_id;
      } catch (err: any) {
        if (
          err.message &&
          (err.message.includes("tentatives atteint") ||
            err.message.includes("max attempts"))
        ) {
          const attempts = await StudentExamService.getAttempts();
          const existing = attempts.find(
            (a: any) =>
              a.exam_id === examId && a.status === "in_progress"
          );
          if (existing) {
            attemptId = existing.id;
            toast.info("Reprise de l'examen en cours");
          } else {
            toast.error("Vous avez déjà utilisé toutes vos tentatives.");
            router.push("/student/exams");
            setLoading(false);
            return;
          }
        } else {
          throw err;
        }
      }

      const [attemptRes, questionsRes] = await Promise.all([
        StudentExamService.getAttempt(attemptId),
        StudentExamService.getQuestions(attemptId),
      ]);

      setAttempt(attemptRes);
      setQuestions(questionsRes);
      setStatus("in_progress");
      await enterFullscreen();
    } catch (err: any) {
      toast.error(err.message || "Impossible de démarrer l'examen");
      router.push("/student/exams");
    } finally {
      setLoading(false);
    }
  }, [
    examId,
    router,
    enterFullscreen,
    setAttempt,
    setQuestions,
    setStatus,
    setLoading,
  ]);

  const handleAcceptRules = () => {
    setShowRules(false);
    startExam();
  };

  const handleManualSubmit = useCallback(() => {
    setShowSubmitConfirm(true);
  }, []);

  const confirmSubmit = useCallback(async () => {
    setShowSubmitConfirm(false);
    await handleAutoSubmit();
  }, [handleAutoSubmit]);

  const getAnsweredCount = () => Object.keys(answers).length;
  const getProgress = () =>
    questions.length > 0 ? (getAnsweredCount() / questions.length) * 100 : 0;
  const currentQuestion = questions[currentQuestionIndex];
  const selectedChoiceIds = answers[currentQuestion?.id]?.choice_id
    ? [answers[currentQuestion.id].choice_id!]
    : [];

  if (showRules) {
    return (
      <ExamRulesModal
        open={true}
        onAccept={handleAcceptRules}
        examTitle={attempt?.exam?.title || "Examen"}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <Loader2 className="h-5 w-5 text-slate-400 animate-spin mb-3" />
        <p className="text-sm text-slate-500">Chargement de l'examen…</p>
      </div>
    );
  }

  if (status === "expired" || status === "completed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 p-10 text-center">
          <p className="text-sm font-semibold text-slate-900 dark:text-zinc-50 mb-1">
            {status === "expired" ? "Temps écoulé" : "Examen terminé"}
          </p>
          <p className="text-xs text-slate-500">
            {status === "expired"
              ? "Le temps imparti est écoulé. L'examen a été soumis automatiquement."
              : "Vous avez soumis votre examen avec succès."}
          </p>
          <button
            onClick={() => router.push("/student/exams")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-900"
          >
            Retour aux examens
          </button>
        </div>
      </div>
    );
  }

  if (!loading && questions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 p-10 text-center">
        <p className="text-sm text-slate-500">
          Cet examen ne contient pas encore de questions.
        </p>
        <button
          onClick={() => router.push("/student/exams")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-900"
        >
          Retour aux examens
        </button>
      </div>
    );
  }

  const answeredCount = getAnsweredCount();
  const progress = getProgress();
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 dark:border-zinc-900 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          {attempt?.exam?.title}
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>
            Question {currentQuestionIndex + 1} / {questions.length}
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-zinc-700" />
          <span>
            {answeredCount} / {questions.length} répondu
            {answeredCount !== 1 && "s"}
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-zinc-700" />
          <AutoSaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
          <ExamTimer
            initialSeconds={attempt?.remaining_seconds ?? 0}
            onAutoSubmit={handleAutoSubmit}
          />
        </div>
        <ExamProgressBar progress={progress} />
      </div>

      {isFlagged && (
        <AntiCheatOverlay
          flagCount={flagCount}
          maxFlags={2}
          onReset={resetFlags}
        />
      )}
      {!isFullscreen && status === "in_progress" && (
        <FullscreenWarning
          open={true}
          exitCount={exitCount}
          maxExits={2}
          onReenter={enterFullscreen}
        />
      )}

      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5">
        {currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            selectedChoiceIds={selectedChoiceIds}
            onSelect={handleSelectAnswer}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={questions.length}
          />
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          disabled={isFirstQuestion}
          onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-zinc-900"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Précédent</span>
        </button>

        <div className="flex-1 flex justify-center overflow-x-auto">
          <QuestionNavigator
            totalQuestions={questions.length}
            answeredQuestionIds={Object.keys(answers).map(Number)}
            currentIndex={currentQuestionIndex}
            onSelect={setCurrentQuestionIndex}
          />
        </div>

        <button
          disabled={isLastQuestion}
          onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-zinc-900"
        >
          <span className="hidden sm:inline">Suivant</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={handleManualSubmit}
          className={
            answeredCount === questions.length
              ? "inline-flex items-center gap-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 text-xs font-bold dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              : "inline-flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 px-4 py-2 text-xs font-medium"
          }
        >
          <Send className="h-3.5 w-3.5" />
          Soumettre l'examen
        </button>
      </div>

      <SubmitConfirmation
        open={showSubmitConfirm}
        onOpenChange={setShowSubmitConfirm}
        onConfirm={confirmSubmit}
        unansweredCount={questions.length - getAnsweredCount()}
      />
    </div>
  );
}