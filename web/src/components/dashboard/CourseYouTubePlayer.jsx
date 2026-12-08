import React, { forwardRef, useCallback, useRef, useState, useEffect } from 'react';
import CourseVideoControlBar from './CourseVideoControlBar';
import { useCourseVideoEngine } from '../../hooks/useCourseVideoEngine';
import { usePlayerChromeVisibility } from '../../hooks/usePlayerChromeVisibility';
import { useLessonWatchProgress } from '../../hooks/useLessonWatchProgress';

const swallowOutboundClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
};

const CourseYouTubePlayer = forwardRef(function CourseYouTubePlayer(
    {
        src,
        title,
        platform = 'iframe',
        youtubeVideoId = '',
        isObscured = false,
        onIframeError,
        hasPrev,
        hasNext,
        onPrevLesson,
        onNextLesson,
        courseId,
        lessonId,
        progressVideoType = 'youtube',
        durationFallback = 0,
    },
    ref
) {
    const shellRef = useRef(null);
    const ytMountRef = useRef(null);
    const vdoIframeRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const setRefs = useCallback(
        (node) => {
            shellRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
        },
        [ref]
    );

    const { chromeVisible, onStageTap } = usePlayerChromeVisibility(shellRef);

    const engine = useCourseVideoEngine({
        platform,
        youtubeVideoId,
        ytMountRef,
        vdoIframeRef,
        src,
        durationFallback,
    });

    const isYouTube = platform === 'youtube';
    const isVdocipher = platform === 'vdocipher';

    const onResumeAt = useCallback(
        (seconds) => {
            if (engine.seekTo) {
                engine.seekTo(seconds);
            } else if (engine.seekToFraction && engine.duration) {
                engine.seekToFraction(seconds / engine.duration);
            }
        },
        [engine]
    );

    const { savedProgressPercent, flushProgress } = useLessonWatchProgress({
        courseId,
        lessonId,
        videoType: progressVideoType,
        engine,
        durationFallback,
        enabled: Boolean(
            courseId &&
                lessonId &&
                !isObscured &&
                (isYouTube || isVdocipher)
        ),
        onResumeAt,
    });

    const handleSeekEnd = useCallback(() => {
        flushProgress?.();
    }, [flushProgress]);

    useEffect(() => {
        const onFsChange = () => {
            setIsFullscreen(document.fullscreenElement === shellRef.current);
        };
        document.addEventListener('fullscreenchange', onFsChange);
        return () => document.removeEventListener('fullscreenchange', onFsChange);
    }, []);

    const toggleFullscreen = useCallback(() => {
        const el = shellRef.current;
        if (!el) return;
        if (document.fullscreenElement === el) {
            document.exitFullscreen?.();
        } else {
            el.requestFullscreen?.();
        }
    }, []);

    const iframeClass = `border-0 absolute inset-0 z-0 w-full h-full transition-all duration-300 ${
        isObscured ? 'opacity-0 pointer-events-none filter blur-xl' : 'opacity-100'
    }`;

    return (
        <div className="course-player-shell w-full min-w-0 rounded-2xl border border-slate-200 overflow-hidden shadow-xl bg-black">
            <div
                ref={setRefs}
                className="relative w-full aspect-video bg-black overflow-hidden"
                onClick={onStageTap}
                role="presentation"
            >
                {isYouTube && (
                    <div className="absolute inset-0 overflow-hidden yt-embed-crop pointer-events-none select-none">
                        <div ref={ytMountRef} className="absolute inset-0 w-full h-full pointer-events-none" />
                    </div>
                )}

                {isVdocipher && (
                    <iframe
                        ref={vdoIframeRef}
                        src={src}
                        className={iframeClass}
                        allowFullScreen
                        allow="autoplay; encrypted-media"
                        title={title || 'Course video'}
                        onError={onIframeError}
                    />
                )}

                {platform === 'iframe' && (
                    <iframe
                        src={src}
                        className={iframeClass}
                        allowFullScreen
                        allow="autoplay; encrypted-media; fullscreen"
                        title={title || 'Course video'}
                        onError={onIframeError}
                    />
                )}

                {isYouTube && !isObscured && (
                    <div
                        role="button"
                        tabIndex={0}
                        aria-label={engine.playing ? 'Pause video' : 'Play video'}
                        className="absolute inset-0 z-20 cursor-pointer flex items-center justify-center"
                        onClick={(e) => {
                            swallowOutboundClick(e);
                            onStageTap?.();
                            engine.togglePlay?.();
                        }}
                        onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                                swallowOutboundClick(e);
                                engine.togglePlay?.();
                            }
                        }}
                    >
                        {!engine.playing && engine.ready && (
                            <span className="w-16 h-16 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center shadow-2xl backdrop-blur-xs transition-transform hover:scale-105">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                            </span>
                        )}
                    </div>
                )}

                {title && (
                    <div
                        className={`absolute top-0 inset-x-0 z-30 px-4 pt-3 pb-10 bg-gradient-to-b from-black/75 to-transparent pointer-events-none transition-opacity duration-200 ${
                            chromeVisible && !isObscured ? 'opacity-100' : 'opacity-0'
                        }`}
                    >
                        <h2 className="text-white text-sm font-semibold truncate leading-snug">{title}</h2>
                    </div>
                )}

                {!isObscured && (
                    <CourseVideoControlBar
                        visible={chromeVisible}
                        engine={engine}
                        savedProgressPercent={savedProgressPercent}
                        onSeekEnd={handleSeekEnd}
                        hasPrev={hasPrev}
                        hasNext={hasNext}
                        onPrevLesson={onPrevLesson}
                        onNextLesson={onNextLesson}
                        onToggleFullscreen={toggleFullscreen}
                        isFullscreen={isFullscreen}
                    />
                )}
            </div>
        </div>
    );
});

export default CourseYouTubePlayer;