import { useEffect, useRef, useState, useCallback } from 'react';
import { StudentExamService } from '@/services/student-exams';
import { AnswerPayload } from '@/types/attempt';

export function useAutoSave({ attemptId, answers, interval = 30000 }: { attemptId: number; answers: Record<number, AnswerPayload>; interval?: number }) {
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const prevAnswers = useRef<Record<number, AnswerPayload>>({});
    const answersRef = useRef(answers);
    const isMounted = useRef(true);

    useEffect(() => {
        answersRef.current = answers;
    }, [answers]);

    useEffect(() => {
        return () => { isMounted.current = false; };
    }, []);

    const save = useCallback(async (explicitAnswers?: Record<number, AnswerPayload>) => {
        if (!attemptId || !isMounted.current) return;

        const currentAnswers = explicitAnswers || answersRef.current;
        const payload = Object.entries(currentAnswers).map(([qId, a]) => ({
            question_id: Number(qId),
            choice_id: a.choice_id ?? null,
            content: a.content ?? null,
        }));

        if (payload.length === 0) return;

        const currentStr = JSON.stringify(payload.sort((a, b) => a.question_id - b.question_id));
        const prevStr = JSON.stringify(
            Object.entries(prevAnswers.current).map(([qId, a]) => ({
                question_id: Number(qId),
                choice_id: a.choice_id ?? null,
                content: a.content ?? null,
            })).sort((a, b) => a.question_id - b.question_id)
        );

        if (currentStr === prevStr) return;

        setIsSaving(true);
        try {
            await StudentExamService.syncAnswers(attemptId, payload);
            if (isMounted.current) {
                prevAnswers.current = { ...currentAnswers };
                setLastSaved(new Date());
            }
        } catch (e) {
            console.error('Auto-save failed', e);
        } finally {
            if (isMounted.current) setIsSaving(false);
        }
    }, [attemptId]);

    useEffect(() => {
        const timer = setInterval(save, interval);
        return () => clearInterval(timer);
    }, [save, interval]);

    useEffect(() => {
        const handleBeforeUnload = () => { save(); };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [save]);

    return { isSaving, lastSaved, save };
}