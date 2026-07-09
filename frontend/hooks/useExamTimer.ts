import { useEffect, useState, useRef, useCallback } from 'react';

export function useExamTimer({ initialSeconds, onExpire }: { initialSeconds: number; onExpire: () => void }) {
    const [remaining, setRemaining] = useState(initialSeconds);
    const [isExpired, setIsExpired] = useState(false);
    const onExpireRef = useRef(onExpire);
    const hasExpired = useRef(false);

    useEffect(() => {
        onExpireRef.current = onExpire;
    }, [onExpire]);

    useEffect(() => {
        if (initialSeconds <= 0) {
            setIsExpired(true);
            return;
        }

        const interval = setInterval(() => {
            setRemaining((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    if (!hasExpired.current) {
                        hasExpired.current = true;
                        setIsExpired(true);
                        onExpireRef.current();
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);
    const formatTime = useCallback((s: number) => {
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    }, []);

    return { remaining, isExpired, formatTime };
}