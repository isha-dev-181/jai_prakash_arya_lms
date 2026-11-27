import { useCallback, useEffect, useRef, useState } from 'react';

const IDLE_MS = 3000;

export function usePlayerChromeVisibility(shellRef) {
    const [chromeVisible, setChromeVisible] = useState(true);
    const timerRef = useRef(null);

    const showChrome = useCallback(() => {
        setChromeVisible(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            setChromeVisible(false);
        }, IDLE_MS);
    }, []);

    useEffect(() => {
        const el = shellRef?.current;
        if (!el) return undefined;

        const onActivity = () => showChrome();

        showChrome();

        el.addEventListener('mousemove', onActivity);
        el.addEventListener('mousedown', onActivity);
        el.addEventListener('touchstart', onActivity, { passive: true });
        el.addEventListener('keydown', onActivity);

        document.addEventListener('fullscreenchange', onActivity);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
            el.removeEventListener('mousemove', onActivity);
            el.removeEventListener('mousedown', onActivity);
            el.removeEventListener('touchstart', onActivity);
            el.removeEventListener('keydown', onActivity);
            document.removeEventListener('fullscreenchange', onActivity);
        };
    }, [shellRef, showChrome]);

    const onStageTap = useCallback(() => {
        setChromeVisible((v) => {
            if (!v) {
                showChrome();
                return true;
            }
            showChrome();
            return true;
        });
    }, [showChrome]);

    return { chromeVisible, showChrome, onStageTap };
}