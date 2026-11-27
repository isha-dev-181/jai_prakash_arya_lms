export function moduleLessonStats(module, statuses = {}) {
  const lessons = module?.lessons || [];
  let completed = 0;
  lessons.forEach((lesson) => {
    const lid = lesson._id || lesson.id;
    if (statuses[lid]?.completed) completed += 1;
  });
  return { completed, total: lessons.length };
}

export function pickSummaryOrFallback(courseSummary, modules, statuses) {
  if (courseSummary) {
    return {
      totalLessons: courseSummary.totalLessons ?? 0,
      completedLessons: courseSummary.completedLessons ?? 0,
      totalModules: courseSummary.totalModules ?? modules?.length ?? 0,
      completedModules: courseSummary.completedModules ?? 0,
      coursePct: courseSummary.courseCompletionPercentage ?? 0,
    };
  }

  let totalLessons = 0;
  let completedLessons = 0;
  let completedModules = 0;
  const moduleCount = modules?.length ?? 0;

  (modules || []).forEach((m) => {
    const { completed, total } = moduleLessonStats(m, statuses);
    totalLessons += total;
    completedLessons += completed;
    if (total > 0 && completed >= total) completedModules += 1;
  });

  const coursePct =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    totalLessons,
    completedLessons,
    totalModules: moduleCount,
    completedModules,
    coursePct,
  };
}