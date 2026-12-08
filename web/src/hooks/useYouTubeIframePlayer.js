import { useCallback, useEffect, useRef, useState } from 'react';

export const PLAYBACK_SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

let youtubeApiPromise = null;

function loadYouTubeApi() {
    if (typeof window === 'undefined') return Promise.resolve(null);
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!youtubeApiPromise) {
        youtubeApiPromise = new Promise((resolve) => {
            const previous = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                previous?.();
                resolve(window.YT);
            };
            if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
                const tag = document.createElement('script');
                tag.src = 'https://www.youtube.com/iframe_api';
                document.head.appendChild(tag);
            }
        });
    }
    return youtubeApiPromise;
}

export function useYouTubeIframePlayer(videoId, mountRef) {
    const playerRef = useRef(null);
    const tickRef = useRef(null);
    const volumeBeforeMuteRef = useRef(100);
    const [ready, setReady] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(100);
    const [muted, setMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);

    const stopTick = useCallback(() => {
        if (tickRef.current) {
            cancelAnimationFrame(tickRef.current);
            tickRef.current = null;
        }
    }, []);

    const startTick = useCallback(() => {
        stopTick();
        const loop = () => {
            const p = playerRef.current;
            if (p?.getCurrentTime) {
                setCurrentTime(p.getCurrentTime() || 0);
                setDuration(p.getDuration() || 0);
            }
            tickRef.current = requestAnimationFrame(loop);
        };
        tickRef.current = requestAnimationFrame(loop);
    }, [stopTick]);

    useEffect(() => {
        if (!videoId || !mountRef?.current) return undefined;

        let cancelled = false;
        setReady(false);
        setPlaying(false);
        setCurrentTime(0);
        setDuration(0);

        loadYouTubeApi().then((YT) => {
            if (cancelled || !YT || !mountRef.current) return;

            playerRef.current = new YT.Player(mountRef.current, {
                width: '100%',
                height: '100%',
                host: 'https://www.youtube-nocookie.com',
                videoId,
                playerVars: {
                    controls: 0,
                    disablekb: 1,
                    modestbranding: 1,
                    rel: 0,
                    iv_load_policy: 3,
                    playsinline: 1,
                    fs: 0,
                    enablejsapi: 1,
                    origin: window.location.origin,
                },
                events: {
                    onReady: (event) => {
                        if (cancelled) return;
                        setReady(true);
                        setDuration(event.target.getDuration() || 0);
                        setVolume(event.target.getVolume?.() ?? 100);
                        setMuted(event.target.isMuted?.() ?? false);
                        setPlaybackRate(event.target.getPlaybackRate?.() ?? 1);
                    },
                    onStateChange: (event) => {
                        const YTPlaying = YT.PlayerState.PLAYING;
                        const isPlay = event.data === YTPlaying;
                        setPlaying(isPlay);
                        if (isPlay) startTick();
                        else stopTick();
                    },
                },
            });
        });

        return () => {
            cancelled = true;
            stopTick();
            try {
                playerRef.current?.destroy?.();
            } catch {
                /* ignore */
            }
            playerRef.current = null;
        };
    }, [videoId, mountRef, startTick, stopTick]);

    const togglePlay = useCallback(() => {
        const p = playerRef.current;
        if (!p?.getPlayerState) return;
        const state = p.getPlayerState();
        if (state === 1) p.pauseVideo();
        else p.playVideo();
    }, []);

    const play = useCallback(() => playerRef.current?.playVideo?.(), []);
    const pause = useCallback(() => playerRef.current?.pauseVideo?.(), []);

    const seekBy = useCallback((delta) => {
        const p = playerRef.current;
        if (!p?.getCurrentTime) return;
        const next = Math.max(0, (p.getCurrentTime() || 0) + delta);
        p.seekTo(next, true);
        setCurrentTime(next);
    }, []);

    const seekTo = useCallback((seconds) => {
        const p = playerRef.current;
        if (!p?.seekTo) return;
        const t = Math.max(0, Number(seconds) || 0);
        p.seekTo(t, true);
        setCurrentTime(t);
    }, []);

    const seekToFraction = useCallback(
        (fraction) => {
            const p = playerRef.current;
            if (!p?.getDuration) return;
            const dur = p.getDuration() || duration || 0;
            if (!dur) return;
            const t = Math.max(0, Math.min(dur, fraction * dur));
            p.seekTo(t, true);
            setCurrentTime(t);
        },
        [duration]
    );

    const setVolumeLevel = useCallback((level) => {
        const p = playerRef.current;
        if (!p?.setVolume) return;
        const v = Math.max(0, Math.min(100, level));
        p.setVolume(v);
        setVolume(v);
        if (v > 0) {
            volumeBeforeMuteRef.current = v;
            setMuted(false);
            p.unMute?.();
        }
    }, []);

    const toggleMute = useCallback(() => {
        const p = playerRef.current;
        if (!p) return;
        if (p.isMuted?.() || muted) {
            p.unMute?.();
            const restore = volumeBeforeMuteRef.current || 100;
            p.setVolume?.(restore);
            setVolume(restore);
            setMuted(false);
        } else {
            if (volume > 0) volumeBeforeMuteRef.current = volume;
            p.mute?.();
            setMuted(true);
        }
    }, [muted, volume]);

    const setPlaybackRateValue = useCallback((rate) => {
        const p = playerRef.current;
        if (!p?.setPlaybackRate) return;
        const next = Number(rate);
        if (!PLAYBACK_SPEEDS.includes(next)) return;
        p.setPlaybackRate(next);
        setPlaybackRate(next);
    }, []);

    const cyclePlaybackRate = useCallback(() => {
        const idx = PLAYBACK_SPEEDS.indexOf(playbackRate);
        const next = PLAYBACK_SPEEDS[(idx + 1) % PLAYBACK_SPEEDS.length];
        setPlaybackRateValue(next);
    }, [playbackRate, setPlaybackRateValue]);

    return {
        ready,
        playing,
        currentTime,
        duration,
        volume,
        muted,
        playbackRate,
        capabilities: { play: true, seek: true, volume: true, speed: true },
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