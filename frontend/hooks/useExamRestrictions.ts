import { useEffect } from 'react';

export function useExamRestrictions({
    enabled = true,
    onViolation,
}: {
    enabled?: boolean;
    onViolation?: (type: string) => void;
}) {
    useEffect(() => {
        if (!enabled) return;

        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            onViolation?.('contextmenu');
        };

        const handleSelectStart = (e: Event) => {
            e.preventDefault();
        };

        const handleCopy = (e: ClipboardEvent) => {
            e.preventDefault();
            onViolation?.('copy');
        };
        const handlePaste = (e: ClipboardEvent) => {
            e.preventDefault();
            onViolation?.('paste');
        };
        const handleCut = (e: ClipboardEvent) => {
            e.preventDefault();
            onViolation?.('cut');
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const isCtrl = e.ctrlKey || e.metaKey;
            const key = e.key.toLowerCase();

            const forbidden = ['c', 'v', 'x', 'a', 'p', 'u', 's'];
            if (isCtrl && forbidden.includes(key)) {
                e.preventDefault();
                onViolation?.(`ctrl+${key}`);
            }

            if (e.key === 'F12') {
                e.preventDefault();
                onViolation?.('f12');
            }

            if (e.key === 'PrintScreen') {
                e.preventDefault();
                onViolation?.('printscreen');
            }
        };

        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('selectstart', handleSelectStart);
        document.addEventListener('copy', handleCopy);
        document.addEventListener('paste', handlePaste);
        document.addEventListener('cut', handleCut);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('selectstart', handleSelectStart);
            document.removeEventListener('copy', handleCopy);
            document.removeEventListener('paste', handlePaste);
            document.removeEventListener('cut', handleCut);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [enabled, onViolation]);
}