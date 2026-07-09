import { useState } from 'react';
import { Attempt, Question, AnswerPayload } from '@/types/attempt';

export function useExamState() {
    const [attempt, setAttempt] = useState<Attempt | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [answers, setAnswers] = useState<Record<number, AnswerPayload>>({});
    const [status, setStatus] = useState<'loading' | 'in_progress' | 'submitting' | 'completed' | 'expired'>('loading');
    const [loading, setLoading] = useState(true);

    const setAnswer = (questionId: number, payload: AnswerPayload) => {
        setAnswers((prev) => ({ ...prev, [questionId]: payload }));
    };

    const reset = () => {
        setAttempt(null);
        setQuestions([]);
        setAnswers({});
        setStatus('loading');
        setLoading(false);
    };

    return {
        attempt, questions, answers, status, loading,
        setAttempt, setQuestions, setAnswer, setStatus, setLoading, reset
    };
}