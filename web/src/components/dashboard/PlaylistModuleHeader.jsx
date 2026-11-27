import React from 'react';

const PlaylistModuleHeader = ({
    index,
    title,
    lessonCount = 0,
    completedCount = 0,
    isOpen,
    onToggle,
    sanitizeDisplay,
}) => {
    const moduleLabel = `Module ${String(index + 1).padStart(2, '0')}`;
    const displayTitle = sanitizeDisplay ? sanitizeDisplay(title) : title;

    return (
        <button
            type="button"
            onClick={onToggle}
            className={`w-full flex items-center justify-between gap-3 text-left px-4 py-3 transition-colors
                ${isOpen ? 'bg-white border-b border-slate-200' : 'bg-slate-100/90 hover:bg-slate-100'}`}
        >
            <div className="min-w-0 flex-1 space-y-0.5">
                <p className="playlist-section-label">{moduleLabel}</p>
                <h3
                    className="text-sm font-bold text-slate-900 leading-snug line-clamp-2"
                    title={displayTitle}
                >
                    {displayTitle}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                    {completedCount}/{lessonCount}{' '}
                    {lessonCount === 1 ? 'lesson' : 'lessons'} complete
                </p>
            </div>
            <div
                className={`p-1.5 rounded-md text-slate-400 shrink-0 transition-transform duration-300
                ${isOpen ? 'rotate-180 text-accent' : ''}`}
                aria-hidden
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m18 15-6-6-6 6" />
                </svg>
            </div>
        </button>
    );
};

export default PlaylistModuleHeader;