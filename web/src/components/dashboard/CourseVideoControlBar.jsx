import React, { useEffect, useRef, useState } from 'react';
import { formatTime } from '../../utils/formatTime';
import { PLAYBACK_SPEEDS } from '../../hooks/useYouTubeIframePlayer';

const SPEED_LABELS = {
    0.25: '0.25',
    0.5: '0.5',
    0.75: '0.75',
    1: 'Normal',
    1.25: '1.25',
    1.5: '1.5',
    1.75: '1.75',
    2: '2',
};

const IconButton = ({ children, onClick, disabled, title, className = '' }) => (
    <button
        type="button"
        title={title}
        disabled={disabled}
        onClick={onClick}
        className={`p-1.5 rounded-md text-white/90 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none transition-colors ${className}`}
    >
        {children}
    </button>
);

function VolumeIcon({ muted, volume }) {
    if (muted || volume === 0) {
        return (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" />
            </svg>
        );
    }
    if (volume < 50) {
        return (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" />
            </svg>
        );
    }
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
    );
}

const CourseVideoControlBar = ({
    visible,
    engine,
    savedProgressPercent = 0,
    onSeekEnd,
    hasPrev,
    hasNext,
    onPrevLesson,
    onNextLesson,
    onToggleFullscreen,
    isFullscreen,
}) => {
    const {
        playing,
        currentTime,
        duration,
        volume,
        muted,
        playbackRate,
        capabilities,
        togglePlay,
        seekBy,
        seekToFraction,
        setVolume,
        toggleMute,
        setPlaybackRate,
    } = engine;

    const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
    const [volumeOpen, setVolumeOpen] = useState(false);
    const speedRef = useRef(null);
    const speedMenuRef = useRef(null);

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
    const savedPct = Math.min(100, Math.max(0, Number(savedProgressPercent) || 0));
    const speedLabel = playbackRate === 1 ? 'Normal' : `${playbackRate}x`;

    useEffect(() => {
        if (!speedMenuOpen) return undefined;

        const onDocMouseDown = (e) => {
            if (
                speedMenuRef.current?.contains(e.target) ||
                speedRef.current?.contains(e.target)
            ) {
                return;
            }
            setSpeedMenuOpen(false);
        };

        const onKeyDown = (e) => {
            if (e.key === 'Escape') setSpeedMenuOpen(false);
        };

        document.addEventListener('mousedown', onDocMouseDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onDocMouseDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [speedMenuOpen]);

    return (
        <div
            className={`course-player-controls absolute bottom-0 left-0 right-0 z-30 bg-black/90 text-white px-2 sm:px-3 pt-2 pb-2 sm:pb-2.5 transition-opacity duration-200 ${
                visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            onMouseDown={(e) => e.stopPropagation()}
        >
            <div className="relative w-full h-1 mb-2 group">
                <div className="absolute inset-0 rounded-full bg-white/25" aria-hidden />
                <div
                    className="absolute inset-y-0 left-0 rounded-full bg-accent/90 pointer-events-none transition-all duration-300"
                    style={{ width: `${savedPct}%` }}
                    aria-hidden
                />
                <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.1}
                    value={progress}
                    disabled={!capabilities.seek || duration <= 0}
                    onChange={(e) => seekToFraction(Number(e.target.value) / 100)}
                    onMouseUp={onSeekEnd}
                    onTouchEnd={onSeekEnd}
                    onPointerUp={onSeekEnd}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Seek"
                />
                <div
                    className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow pointer-events-none"
                    style={{ left: `calc(${Math.min(100, progress)}% - 5px)` }}
                    aria-hidden
                />
            </div>

            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                <IconButton title={playing ? 'Pause' : 'Play'} onClick={togglePlay} disabled={!capabilities.play}>
                    {playing ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    )}
                </IconButton>

                <IconButton
                    title="Back 10 seconds"
                    onClick={() => {
                        seekBy(-10);
                        onSeekEnd?.();
                    }}
                    disabled={!capabilities.seek}
                >
                    <span className="text-[10px] font-bold px-0.5">-10s</span>
                </IconButton>

                <IconButton
                    title="Forward 10 seconds"
                    onClick={() => {
                        seekBy(10);
                        onSeekEnd?.();
                    }}
                    disabled={!capabilities.seek}
                >
                    <span className="text-[10px] font-bold px-0.5">+10s</span>
                </IconButton>

                <IconButton title="Previous lesson" onClick={onPrevLesson} disabled={!hasPrev}>
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 6h2v12H6zm4 6l9-6v12z" />
                        </svg>
                        Prev
                    </span>
                </IconButton>

                <IconButton title="Next lesson" onClick={onNextLesson} disabled={!hasNext}>
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold">
                        Next
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M16 18h2V6h-2zM6 12l9 6V6z" />
                        </svg>
                    </span>
                </IconButton>

                <span className="text-[11px] tabular-nums text-white/80 ml-1 hidden sm:inline">
                    {formatTime(currentTime)} / {formatTime(duration)}
                </span>

                <div className="flex-1 min-w-[8px]" />

                <div className="relative flex items-center gap-1" ref={speedRef}>
                    <button
                        type="button"
                        disabled={!capabilities.speed}
                        onClick={() => setSpeedMenuOpen((o) => !o)}
                        className="text-[11px] font-semibold px-2 py-1.5 rounded-md hover:bg-white/10 disabled:opacity-40 flex items-center gap-1"
                        title="Playback speed"
                    >
                        {speedLabel}
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="opacity-80">
                            <path d="M7 10l5 5 5-5z" />
                        </svg>
                    </button>

                    {speedMenuOpen && capabilities.speed && (
                        <div
                            ref={speedMenuRef}
                            className="course-player-speed-menu absolute bottom-full right-0 mb-2 py-1 min-w-[128px] max-h-48 overflow-y-auto rounded-md bg-neutral-900/95 border border-white/10 shadow-lg z-40"
                            role="menu"
                        >
                            {PLAYBACK_SPEEDS.map((rate) => {
                                const active = playbackRate === rate;
                                return (
                                    <button
                                        key={rate}
                                        type="button"
                                        role="menuitem"
                                        className={`w-full text-left px-3 py-2 text-sm hover:bg-white/10 ${
                                            active ? 'text-white font-semibold' : 'text-white/85'
                                        }`}
                                        onClick={() => {
                                            setPlaybackRate(rate);
                                            setSpeedMenuOpen(false);
                                        }}
                                    >
                                        {SPEED_LABELS[rate] ?? rate}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div
                    className="relative flex items-center group/vol focus-within:outline-none"
                    onMouseEnter={() => setVolumeOpen(true)}
                    onMouseLeave={() => setVolumeOpen(false)}
                >
                    <IconButton
                        title={muted ? 'Unmute' : 'Mute'}
                        onClick={() => {
                            toggleMute();
                            setVolumeOpen(true);
                        }}
                        disabled={!capabilities.volume}
                    >
                        <VolumeIcon muted={muted} volume={volume} />
                    </IconButton>

                    <div
                        className={`flex items-center overflow-hidden transition-all duration-200 course-player-volume-slider
                        group-hover/vol:w-20 sm:group-hover/vol:w-24 group-hover/vol:opacity-100 group-hover/vol:ml-1 group-focus-within/vol:w-20
                        ${volumeOpen ? 'w-20 sm:w-24 opacity-100 ml-1' : 'w-0 opacity-0 ml-0 pointer-events-none group-hover/vol:pointer-events-auto group-focus-within/vol:pointer-events-auto'}
                    `}
                    >
                        <input
                            type="range"
                            min={0}
                            max={100}
                            value={muted ? 0 : volume}
                            disabled={!capabilities.volume}
                            onChange={(e) => setVolume(Number(e.target.value))}
                            onPointerDown={() => setVolumeOpen(true)}
                            className="w-full h-1 accent-white cursor-pointer disabled:opacity-40"
                            aria-label="Volume"
                        />
                    </div>
                </div>

                <IconButton title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'} onClick={onToggleFullscreen}>
                    {isFullscreen ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 3H5v4M15 3h4v4M9 21H5v-4M15 21h4v-4" />
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
                        </svg>
                    )}
                </IconButton>
            </div>
        </div>
    );
};

export default CourseVideoControlBar;