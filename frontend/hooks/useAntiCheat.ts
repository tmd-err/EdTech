import { useEffect, useState, useRef } from 'react';

export function useAntiCheat({
    maxFlags = 2,
    onFlag,
    onExceed
}: {
    maxFlags?: number;
    onFlag?: (count: number) => void;
    onExceed?: () => void;
}) {
    const [flagCount, setFlagCount] = useState(0);
    const [isFlagged, setIsFlagged] = useState(false);
    const flagCountRef = useRef(0);
    const hasExceeded = useRef(false);

    useEffect(() => {
        flagCountRef.current = flagCount;
    }, [flagCount]);

    useEffect(() => {
        const handleVisibility = () => {
            if (document.hidden && !hasExceeded.current) {
                const newCount = flagCountRef.current + 1;
                setFlagCount(newCount);
                flagCountRef.current = newCount;
                onFlag?.(newCount);

                if (newCount >= maxFlags) {
                    hasExceeded.current = true;
                    setIsFlagged(true);
                    onExceed?.();
                }
            }
        };

        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            const newCount = flagCountRef.current + 1;
            setFlagCount(newCount);
            flagCountRef.current = newCount;
            onFlag?.(newCount);
            if (newCount >= maxFlags) {
                hasExceeded.current = true;
                setIsFlagged(true);
                onExceed?.();
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const isCtrl = e.ctrlKey || e.metaKey;
            const key = e.key.toLowerCase();

            const forbiddenDev = ['f12', 'u', 'i', 'j'];
            if ((isCtrl && e.shiftKey && (key === 'i' || key === 'j')) ||
                (isCtrl && key === 'u') ||
                key === 'f12') {
                e.preventDefault();
                const newCount = flagCountRef.current + 1;
                setFlagCount(newCount);
                flagCountRef.current = newCount;
                onFlag?.(newCount);
                if (newCount >= maxFlags) {
                    hasExceeded.current = true;
                    setIsFlagged(true);
                    onExceed?.();
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibility);
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibility);
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [maxFlags, onFlag, onExceed]);

    return {
        flagCount,
        isFlagged,
        resetFlags: () => {
            setFlagCount(0);
            flagCountRef.current = 0;
            hasExceeded.current = false;
            setIsFlagged(false);
        }
    };
}