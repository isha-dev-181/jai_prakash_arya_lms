export function normalizeLessonId(id) {
  if (id == null || id === '') return '';
  if (typeof id === 'object' && id._id != null) return String(id._id);
  return String(id);
}

export function mergeLessonStatus(prev = {}, next = {}) {
  const merged = { ...prev, ...next };

  const prevProgress = Number(prev.progress);
  const nextProgress = Number(next.progress);
  const hasPrev = Number.isFinite(prevProgress);
  const hasNext = Number.isFinite(nextProgress);

  if (hasPrev || hasNext) {
    merged.progress = Math.max(hasPrev ? prevProgress : 0, hasNext ? nextProgress : 0);
  } else if (prev.progress !== undefined) {
    merged.progress = prev.progress;
  }

  merged.completed = Boolean(prev.completed || next.completed);

  if (prev.unlocked !== undefined || next.unlocked !== undefined) {
    merged.unlocked =
      typeof next.unlocked === 'boolean'
        ? next.unlocked
        : prev.unlocked !== undefined
          ? prev.unlocked
          : true;
  }

  return merged;
}

export function mergeStatusMap(existing = {}, incoming = {}) {
  const out = { ...existing };
  Object.entries(incoming || {}).forEach(([rawId, status]) => {
    const lessonId = normalizeLessonId(rawId);
    if (!lessonId) return;
    out[lessonId] = mergeLessonStatus(out[lessonId] || {}, status || {});
  });
  return out;
}