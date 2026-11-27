import React, { forwardRef } from 'react';

const TYPE_META = {
    quiz: { label: 'Quiz', className: 'text-purple-600' },
    assignment: { label: 'Assignment', className: 'text-orange-600' },
    text: { label: 'Reading', className: 'text-cyan-700' },
    default: { label: 'Video', className: 'text-slate-500' },
};

const LessonTrackItem = forwardRef(function LessonTrackItem(
    {
        title,
        progress,
        completed = false,
        isActive,
        onPlay,
        unlocked = true,
        type = 'video',
        variant = 'default',
        compact = false,
    },
    ref
) {
    const isPlaylist = variant === 'playlist';
    const numericProgress = completed
        ? 100
        : Math.min(100, Math.max(0, Number(progress) || 0));
    const showProgressBar = isPlaylist && !completed && (isActive || numericProgress > 0);
    const meta = TYPE_META[type] || TYPE_META.default;

    const getIcon = (size = 16) => {
        const props = { width: size, height: size, viewBox: '0 0 24 24' };
        switch (type) {
            case 'quiz':
                return (
                    <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 11l3 3L22 4" />
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                );
            case 'assignment':
                return (
                    <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                    </svg>
                );
            case 'text':
                return (
                    <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                );
            default:
                return (
                    <svg {...props} fill="currentColor">
                        <path d="M5 3l14 9-14 9V3z" />
                    </svg>
                );
        }
    };

    const getLabel = () => {
        const pill = 'text-[11px] px-2 py-0.5 rounded-md font-medium';
        switch (type) {
            case 'quiz':
                return <span className={`${pill} bg-purple-50 text-purple-700 border border-purple-100`}>Quiz</span>;
            case 'assignment':
                return <span className={`${pill} bg-orange-50 text-orange-700 border border-orange-100`}>Assignment</span>;
            case 'text':
                return <span className={`${pill} bg-cyan-50 text-cyan-700 border border-cyan-100`}>Reading</span>;
            default:
                return <span className={`${pill} bg-slate-100 text-slate-600 border border-slate-200/80`}>Video</span>;
        }
    };

    const getButtonText = () => {
        switch (type) {
            case 'quiz': return 'Take Quiz';
            case 'assignment': return 'Submit';
            case 'text': return 'Read';
            default: return 'Play';
        }
    };

    const progressPercent =
        typeof progress === 'number'
            ? (Math.round(progress) === progress ? `${progress}%` : `${progress.toFixed(0)}%`)
            : `${progress}%`;

    if (isPlaylist) {
        const titleClamp = compact ? 'line-clamp-3' : 'line-clamp-2';

        return (
            <button
                ref={ref}
                type="button"
                onClick={onPlay}
                title={title}
                className={`group w-full text-left grid grid-cols-[2rem_1fr] gap-x-3 items-start py-3 pr-3 pl-3 transition-colors duration-200 border-l-[3px]
                    ${isActive ? 'border-l-accent bg-accent/5' : 'border-l-transparent hover:bg-slate-50/90'}
                    ${!unlocked ? 'opacity-75' : ''}`}
            >
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all justify-self-center
                    ${
                        completed
                            ? 'bg-emerald-500 text-white'
                            : isActive
                              ? 'bg-accent text-white'
                              : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/80'
                    }`}
                >
                    {completed ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    ) : (
                        getIcon(14)
                    )}
                </div>

                <div className="min-w-0 space-y-1.5">
                    <h4
                        className={`playlist-lesson-title ${titleClamp} ${
                            isActive ? 'text-accent font-semibold' : 'text-slate-700'
                        }`}
                    >
                        {title}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                        <span className="font-medium">{meta.label}</span>
                        {isActive && (
                            <span className="font-semibold text-accent flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                                Now playing
                            </span>
                        )}
                        {!unlocked && (
                            <span className="flex items-center gap-0.5 text-slate-400">
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="11" width="18" height="11" rx="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                                Locked
                            </span>
                        )}
                    </div>

                    {showProgressBar && (
                        <div className="flex items-center gap-2 pt-0.5 max-w-full">
                            <div className="h-1 bg-slate-200 rounded-full overflow-hidden flex-1">
                                <div
                                    className="h-full bg-accent rounded-full transition-all duration-500"
                                    style={{ width: `${numericProgress}%` }}
                                />
                            </div>
                            <span className="text-[11px] text-slate-500 font-medium shrink-0 tabular-nums">
                                {progressPercent}
                            </span>
                        </div>
                    )}
                </div>
            </button>
        );
    }

    return (
        <div
            ref={ref}
            className={`group flex flex-col md:flex-row md:items-center justify-between p-5 md:p-6 transition-all bg-white hover:bg-slate-50/80 border-b border-slate-100 last:border-b-0
            ${isActive ? 'bg-blue-50/50' : ''}`}
        >
            <div className="flex items-start md:items-center gap-4 flex-1 min-w-0">
                <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all
                    ${isActive ? 'bg-accent text-white shadow-sm' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-accent'}`}
                >
                    {getIcon()}
                </div>

                <div className="space-y-2 flex-1 min-w-0 pr-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h4 className="font-semibold text-slate-900 text-sm md:text-base tracking-tight truncate group-hover:text-accent transition-colors">
                            {title}
                        </h4>
                        <div className="flex items-center gap-1.5">{getLabel()}</div>
                    </div>

                    <div className="flex items-center gap-3 max-w-xs">
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden flex-1">
                            <div
                                className="h-full bg-accent rounded-full transition-all duration-500"
                                style={{ width: `${numericProgress}%` }}
                            />
                        </div>
                        <span className="text-xs text-slate-400 font-medium">{progressPercent}</span>
                    </div>
                </div>
            </div>

            <div className="mt-4 md:mt-0 md:pl-6 flex items-center shrink-0">
                {unlocked ? (
                    <button
                        type="button"
                        onClick={onPlay}
                        className="px-6 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] inline-flex items-center gap-1.5"
                    >
                        {getButtonText()}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={onPlay}
                        className="px-5 py-2.5 bg-slate-100 text-slate-400 font-semibold text-xs rounded-xl cursor-not-allowed border border-slate-200 inline-flex items-center gap-1.5"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Locked
                    </button>
                )}
            </div>
        </div>
    );
});

export default LessonTrackItem;