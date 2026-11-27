import React, { useEffect, useRef, useMemo } from 'react';
import LessonTrackItem from './LessonTrackItem';
import PlaylistModuleHeader from './PlaylistModuleHeader';
import { moduleLessonStats, pickSummaryOrFallback } from '../../utils/courseProgressStats';
import { normalizeLessonId } from '../../utils/lessonStatusMerge';

const CoursePlaylistPanel = ({
    modules = [],
    activeAccordion,
    setActiveAccordion,
    selectedLesson,
    dripStatuses = {},
    courseSummary = null,
    onLessonSelect,
    sanitizeDisplay,
    maxHeight,
}) => {
    const scrollContainerRef = useRef(null);
    const activeLessonRef = useRef(null);

    const moduleCount = modules?.length || 0;
    const lessonCount = modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) ?? 0;
    const isManyModules = moduleCount >= 8;

    const headerStats = useMemo(
        () => pickSummaryOrFallback(courseSummary, modules, dripStatuses),
        [courseSummary, modules, dripStatuses]
    );

    useEffect(() => {
        if (!selectedLesson || !activeLessonRef.current || !scrollContainerRef.current) return;
        const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
        if (!isDesktop) return;

        activeLessonRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [selectedLesson?._id]);

    const handleModuleToggle = (accordionKey) => {
        const isOpen = activeAccordion === accordionKey;
        if (isOpen) {
            setActiveAccordion(null);
            return;
        }
        setActiveAccordion(accordionKey);
    };

    const panelStyle =
        maxHeight != null && maxHeight > 0
            ? { maxHeight: `${maxHeight}px` }
            : undefined;

    return (
        <aside
            className="player-reveal opacity-0 w-full min-h-0 min-w-0 flex flex-col bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden"
            style={panelStyle}
        >
            <div className="shrink-0 z-10 bg-white border-b border-slate-200/80 px-4 py-3.5 space-y-2">
                <div>
                    <h2 className="text-[15px] font-bold text-slate-900 tracking-tight">Course Curriculum</h2>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                        {headerStats.completedLessons}/{headerStats.totalLessons || lessonCount} lessons ·{' '}
                        {headerStats.completedModules}/{headerStats.totalModules || moduleCount} modules
                    </p>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <span>Course progress</span>
                        <span className="text-slate-800 tabular-nums">
                            {Math.round(headerStats.coursePct)}%
                        </span>
                    </div>
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-accent rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, headerStats.coursePct)}%` }}
                        />
                    </div>
                </div>
            </div>

            <div
                ref={scrollContainerRef}
                className={`playlist-scroll flex-1 min-h-0 overflow-y-auto ${
                    maxHeight == null ? 'lg:overflow-visible' : ''
                }`}
            >
                <div className="divide-y divide-slate-200/80">
                    {modules?.map((module, i) => {
                        const accordionKey = module._id ?? i;
                        const isOpen = activeAccordion === accordionKey;
                        const modStats = moduleLessonStats(module, dripStatuses);

                        return (
                            <div key={accordionKey}>
                                <PlaylistModuleHeader
                                    index={i}
                                    title={module.title}
                                    lessonCount={module.lessons?.length || 0}
                                    completedCount={modStats.completed}
                                    isOpen={isOpen}
                                    onToggle={() => handleModuleToggle(accordionKey)}
                                    sanitizeDisplay={sanitizeDisplay}
                                />

                                <div
                                    className={`transition-all duration-300 ease-in-out ${
                                        isOpen ? 'max-h-[3000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
                                    }`}
                                >
                                    <div className="bg-white border-l-2 border-slate-200/60 ml-3 mr-1 py-1">
                                        {module.lessons?.map((lesson, li) => {
                                            const lid =
                                                normalizeLessonId(lesson._id || lesson.id) || String(li);
                                            const status = dripStatuses[lid] || {};
                                            const progress = status.progress ?? lesson.progress ?? 0;
                                            const completed = Boolean(status.completed);
                                            const unlocked =
                                                typeof status.unlocked === 'boolean' ? status.unlocked : true;
                                            const isActive =
                                                selectedLesson?._id === lesson._id ||
                                                (selectedLesson?.id && selectedLesson.id === lesson.id);

                                            return (
                                                <LessonTrackItem
                                                    key={lesson._id || li}
                                                    ref={isActive ? activeLessonRef : null}
                                                    title={sanitizeDisplay(lesson.title)}
                                                    type={lesson.type}
                                                    progress={progress}
                                                    completed={completed}
                                                    unlocked={unlocked}
                                                    isActive={isActive}
                                                    variant="playlist"
                                                    compact={isManyModules}
                                                    onPlay={() => onLessonSelect(lesson)}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
};

export default CoursePlaylistPanel;