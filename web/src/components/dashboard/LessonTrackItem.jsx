import React from 'react';

const LessonTrackItem = ({ title, progress, isActive, onPlay, unlocked = true, type = 'video' }) => {
    const getIcon = () => {
        switch (type) {
            case 'quiz':
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 11l3 3L22 4" />
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                );
            case 'assignment':
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                );
            case 'text':
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                );
            default:
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M5 3l14 9-14 9V3z"/>
                    </svg>
                );
        }
    };

    const getLabel = () => {
        switch (type) {
            case 'quiz':
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/80">Quiz</span>;
            case 'assignment':
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200/80">Assignment</span>;
            case 'text':
                return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/80">Reading</span>;
            default:
                return (
                    <>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">Video</span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">Secure</span>
                    </>
                );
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

    return (
        <div className={`group flex flex-col md:flex-row md:items-center justify-between p-5 md:p-6 transition-all bg-white hover:bg-slate-50/80 border-b border-slate-100 last:border-b-0
            ${isActive ? 'bg-blue-50/50' : ''}`}>
            
            <div className="flex items-start md:items-center gap-4 flex-1 min-w-0">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all
                    ${isActive ? 'bg-accent text-white shadow-sm' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-accent'}`}>
                    {getIcon()}
                </div>

                <div className="space-y-2 flex-1 min-w-0 pr-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h4 className="font-semibold text-slate-900 text-sm md:text-base tracking-tight truncate group-hover:text-accent transition-colors">
                            {title}
                        </h4>
                        <div className="flex items-center gap-1.5">
                            {getLabel()}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex items-center gap-3 max-w-xs">
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden flex-1">
                            <div 
                                className="h-full bg-accent rounded-full transition-all duration-500" 
                                style={{ width: `${Math.min(100, Math.max(0, Number(progress) || 0))}%` }} 
                            />
                        </div>
                        <span className="text-xs text-slate-400 font-medium">
                            {typeof progress === 'number' ? (Math.round(progress) === progress ? `${progress}%` : `${progress.toFixed(0)}%`) : `${progress}%`}
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-4 md:mt-0 md:pl-6 flex items-center shrink-0">
                {unlocked ? (
                    <button 
                        onClick={onPlay}
                        className="px-6 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] inline-flex items-center gap-1.5"
                    >
                        {getButtonText()}
                    </button>
                ) : (
                    <button
                        onClick={onPlay}
                        className="px-5 py-2.5 bg-slate-100 text-slate-400 font-semibold text-xs rounded-xl cursor-not-allowed border border-slate-200 inline-flex items-center gap-1.5"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        Locked
                    </button>
                )}
            </div>
        </div>
    );
};

export default LessonTrackItem;
