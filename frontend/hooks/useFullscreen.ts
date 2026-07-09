import { useEffect, useState, useCallback, useRef } from 'react';

export function useFullscreen({
    onExit,
    maxExits = 2,
}: {
    onExit?: () => void;
    maxExits?: number;
}) {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [exitCount, setExitCount] = useState(0);
    const hasExceeded = useRef(false);

    const enterFullscreen = useCallback(async () => {
        if (!document.fullscreenElement) {
            try {
                await document.documentElement.requestFullscreen?.();
                setIsFullscreen(true);
            } catch (e) {
                console.warn('Fullscreen request denied');
            }
        }
    }, []);

    const exitFullscreen = useCallback(() => {
        if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen();
        }
    }, []);

    const handleFullscreenChange = useCallback(() => {
        const isNowFullscreen = !!document.fullscreenElement;
        setIsFullscreen(isNowFullscreen);

        if (!isNowFullscreen && !hasExceeded.current) {
            setExitCount((prev) => {
                const newCount = prev + 1;
                if (newCount >= maxExits) {
                    hasExceeded.current = true;
                    onExit?.();
                }
                return newCount;
            });
        }
    }, [maxExits, onExit]);

    useEffect(() => {
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, [handleFullscreenChange]);

    return {
        isFullscreen,
        exitCount,
        enterFullscreen,
        exitFullscreen,
    };
}