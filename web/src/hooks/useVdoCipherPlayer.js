import { useCallback, useEffect, useRef, useState } from 'react';

const VDO_ORIGIN = 'https://player.vdocipher.com';
const POLL_MS = 2000;
const STALE_MS = 3000;

function pickTime(data) {
  if (typeof data.currentTime === 'number') return data.currentTime;
  if (typeof data.current_time === 'number') return data.current_time;
  if (typeof data.time === 'number') return data.time;
  if (data.payload && typeof data.payload.currentTime === 'number') return data.payload.currentTime;
  return null;
}

function pickDuration(data) {
  if (typeof data.duration === 'number') return data.duration;
  if (typeof data.videoDuration === 'number') return data.videoDuration;
  if (data.payload && typeof data.payload.duration === 'number') return data.payload.duration;
  return null;
}

export function useVdoCipherPlayer(iframeRef, src, durationFallback = 0) {
    const volumeBeforeMuteRef = useRef(100);
    const lastTimeUpdateRef = useRef(0);
    const [ready, setReady] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(100);
    const [muted, setMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);

    const effectiveDuration = Math.max(duration, Number(durationFallback) || 0);

    const post = useCallback((payload) => {
        const win = iframeRef.current?.contentWindow;
        if (!win || !src) return;
        try {
            win.postMessage(typeof payload === 'string' ? payload : JSON.stringify(payload), VDO_ORIGIN);
        } catch {
            /* cross-origin */
        }
    }, [iframeRef, src]);

    const requestTime = useCallback(() => {
        post({ event: 'getCurrentTime' });
        post({ method: 'getCurrentTime' });
        post({ type: 'getCurrentTime' });
    }, [post]);

    useEffect(() => {
        if (!src) return undefined;

        const onMessage = (event) => {
            if (event.origin !== VDO_ORIGIN) return;
            let data = event.data;
            if (typeof data === 'string') {
                try {
                    data = JSON.parse(data);
                } catch {
                    return;
                }
            }
            if (!data || typeof data !== 'object') return;

            const evt = data.event || data.type || data.status;
            if (evt === 'ready' || data.status === 'ready') setReady(true);

            const t = pickTime(data);
            if (t != null) {
                setCurrentTime(t);
                lastTimeUpdateRef.current = Date.now();
            }
            const d = pickDuration(data);
            if (d != null && d > 0) setDuration(d);

            if (
                evt === 'timeupdate' ||
                evt === 'timeUpdate' ||
                evt === 'progress'
            ) {
                lastTimeUpdateRef.current = Date.now();
            }
            if (evt === 'play' || evt === 'playing') setPlaying(true);
            if (evt === 'pause' || evt === 'paused') setPlaying(false);
        };

        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [src]);

    useEffect(() => {
        if (!src) return undefined;
        setReady(Boolean(src));
        setPlaying(false);
        setCurrentTime(0);
        setDuration(Number(durationFallback) || 0);
        lastTimeUpdateRef.current = 0;

        const poll = setInterval(() => {
            const stale = Date.now() - lastTimeUpdateRef.current > STALE_MS;
            if (stale) requestTime();
        }, POLL_MS);

        return () => clearInterval(poll);
    }, [src, durationFallback, requestTime]);

    useEffect(() => {
        if (durationFallback > 0 && duration === 0) {
            setDuration(Number(durationFallback));
        }
    }, [durationFallback, duration]);

    const togglePlay = useCallback(() => {
        if (playing) post({ event: 'pause' });
        else post({ event: 'play' });
        setPlaying((p) => !p);
    }, [playing, post]);

    const play = useCallback(() => {
        post({ event: 'play' });
        setPlaying(true);
    }, [post]);

    const pause = useCallback(() => {
        post({ event: 'pause' });
        setPlaying(false);
    }, [post]);

    const seekBy = useCallback(
        (delta) => {
            post({ event: 'seek', time: Math.max(0, currentTime + delta) });
            setCurrentTime((t) => Math.max(0, t + delta));
            lastTimeUpdateRef.current = Date.now();
        },
        [post, currentTime]
    );

    const seekTo = useCallback(
        (seconds) => {
            const t = Math.max(0, Number(seconds) || 0);
            post({ event: 'seek', time: t });
            setCurrentTime(t);
            lastTimeUpdateRef.current = Date.now();
        },
        [post]
    );

    const seekToFraction = useCallback(
        (fraction) => {
            if (!effectiveDuration) return;
            const t = Math.max(0, Math.min(effectiveDuration, fraction * effectiveDuration));
            post({ event: 'seek', time: t });
            setCurrentTime(t);
            lastTimeUpdateRef.current = Date.now();
        },
        [post, effectiveDuration]
    );

    const setVolumeLevel = useCallback(
        (level) => {
            const v = Math.max(0, Math.min(100, level));
            post({ event: 'setVolume', volume: v / 100 });
            setVolume(v);
            if (v > 0) {
                volumeBeforeMuteRef.current = v;
                setMuted(false);
                post({ event: 'unMute' });
            }
        },
        [post]
    );

    const toggleMute = useCallback(() => {
        if (muted) {
            post({ event: 'unMute' });
            const restore = volumeBeforeMuteRef.current || 100;
            post({ event: 'setVolume', volume: restore / 100 });
            setVolume(restore);
            setMuted(false);
        } else {
            if (volume > 0) volumeBeforeMuteRef.current = volume;
            post({ event: 'mute' });
            setMuted(true);
        }
    }, [muted, post, volume]);

    const setPlaybackRateValue = useCallback(
        (rate) => {
            const next = Number(rate);
            post({ event: 'setPlaybackRate', rate: next });
            setPlaybackRate(next);
        },
        [post]
    );

    const cyclePlaybackRate = useCallback(() => {
        const speeds = [1, 1.25, 1.5, 2];
        const idx = speeds.indexOf(playbackRate);
        const next = speeds[(idx + 1) % speeds.length];
        setPlaybackRateValue(next);
    }, [playbackRate, setPlaybackRateValue]);

    return {
        ready,
        playing,
        currentTime,
        duration: effectiveDuration,
        volume,
        muted,
        playbackRate,
        capabilities: { play: true, seek: true, volume: false, speed: false },
        togglePlay,
        play,
        pause,
        seekBy,
        seekTo,
        seekToFraction,
        setVolume: setVolumeLevel,
        toggleMute,
        setPlaybackRate: setPlaybackRateValue,
        cyclePlaybackRate,
    };
}