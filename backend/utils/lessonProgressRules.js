export const COMPLETION_END_RATIO = 0.99;
/** Max seconds between position samples treated as continuous watch (≈2 ticks at 1x). */
export const MAX_WATCH_SAMPLE_GAP_SEC = 2.5;

export function furthestPercent(furthestSeconds, videoDuration) {
  const duration = Number(videoDuration) || 0;
  if (duration <= 0) return 0;
  const f = Math.max(0, Number(furthestSeconds) || 0);
  return Math.min(100, Math.round((f / duration) * 10000) / 100);
}

export function resolvePriorFurthestSeconds(existingDoc, videoDuration) {
  if (!existingDoc) return 0;
  if (existingDoc.completed) {
    const duration = Number(videoDuration) || Number(existingDoc.videoDuration) || 0;
    return duration > 0 ? duration : 0;
  }
  const fromPct =
    Number(videoDuration) > 0
      ? (Number(existingDoc.progressPercentage) || 0) / 100 * Number(videoDuration)
      : 0;
  const fromField = Number(existingDoc.furthestPosition ?? existingDoc.lastPosition) || 0;
  return Math.max(fromPct, fromField);
}

export function mergeCoveredSegments(existing = [], incoming = []) {
  const normalized = [...(existing || []), ...(incoming || [])]
    .map((s) => ({
      start: Math.max(0, Number(s.start)),
      end: Math.max(0, Number(s.end)),
    }))
    .filter((s) => s.end > s.start)
  .sort((a, b) => a.start - b.start);

  if (normalized.length === 0) return [];

  const merged = [{ ...normalized[0] }];
  for (let i = 1; i < normalized.length; i++) {
    const curr = normalized[i];
    const last = merged[merged.length - 1];
    if (curr.start <= last.end + 0.25) {
      last.end = Math.max(last.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export function totalCoveredSeconds(segments = []) {
  return (segments || []).reduce((sum, seg) => sum + (seg.end - seg.start), 0);
}

export function coveragePercent(segments, videoDuration) {
  const duration = Number(videoDuration) || 0;
  if (duration <= 0) return 0;
  const covered = totalCoveredSeconds(segments);
  return Math.min(100, Math.round((covered / duration) * 10000) / 100);
}

export function canMarkLessonCompleted({
  progressPercentage,
  furthestSeconds,
  videoDuration,
  alreadyCompleted,
}) {
  if (alreadyCompleted) return true;
  const duration = Number(videoDuration) || 0;
  const pct = Number(progressPercentage) || 0;
  if (pct >= 100) return true;
  if (duration > 0) {
    const f = Number(furthestSeconds) || 0;
    if (f >= duration * COMPLETION_END_RATIO) return true;
  }
  return false;
}

/**
 * Apply segment merge, coverage %, watch time, and completion rules to a progress-like doc.
 * Mutates fields on the returned object (plain object for DB writes).
 */
export function applyLessonProgressRules(existingDoc, updateData = {}) {
  const out = { ...updateData };

  delete out.completed;
  if (updateData.completed === true) {
    // Client cannot force completion; rules decide below.
  }

  const priorSegments = existingDoc?.coveredSegments || [];
  const incomingSegments = updateData.coveredSegments;
  if (incomingSegments !== undefined) {
    out.coveredSegments = mergeCoveredSegments(priorSegments, incomingSegments);
  } else if (existingDoc?.coveredSegments) {
    out.coveredSegments = existingDoc.coveredSegments;
  }

  const videoDuration = Number(
    updateData.videoDuration ?? existingDoc?.videoDuration ?? 0
  );
  if (updateData.videoDuration !== undefined) {
    out.videoDuration = videoDuration;
  }

  const segments = out.coveredSegments || priorSegments || [];
  out.totalCovered = totalCoveredSeconds(segments);

  const incomingFurthest = Math.max(
    Number(updateData.furthestPosition) || 0,
    Number(updateData.currentPosition) || 0,
    Number(updateData.lastPosition) || 0
  );
  const priorFurthest = resolvePriorFurthestSeconds(existingDoc, videoDuration);
  const furthestSeconds = Math.max(priorFurthest, incomingFurthest);
  out.furthestPosition = furthestSeconds;

  const segmentPct = coveragePercent(segments, videoDuration);
  const positionPct = furthestPercent(furthestSeconds, videoDuration);
  const priorPct = Number(existingDoc?.progressPercentage) || 0;
  out.progressPercentage = Math.min(
    100,
    Math.max(priorPct, segmentPct, positionPct)
  );

  const existingWatch = Number(existingDoc?.watchTime) || 0;
  if (updateData.watchedDelta !== undefined) {
    const delta = Math.max(0, Number(updateData.watchedDelta) || 0);
    out.watchTime = Math.max(existingWatch, existingWatch + delta);
  } else if (updateData.watchTime !== undefined) {
    out.watchTime = Math.max(existingWatch, Number(updateData.watchTime) || 0);
  }

  if (updateData.currentPosition !== undefined) {
    out.currentPosition = Math.max(0, Number(updateData.currentPosition) || 0);
  }
  if (updateData.lastPosition !== undefined) {
    out.lastPosition = Math.max(0, Number(updateData.lastPosition) || 0);
  }
  if (updateData.videoType !== undefined) {
    out.videoType = String(updateData.videoType).toLowerCase();
  }

  const alreadyCompleted = Boolean(existingDoc?.completed);
  const shouldComplete = canMarkLessonCompleted({
    progressPercentage: out.progressPercentage,
    furthestSeconds,
    videoDuration,
    alreadyCompleted,
  });

  if (alreadyCompleted) {
    out.completed = true;
    out.progressPercentage = Math.max(out.progressPercentage, priorPct, 100);
    out.furthestPosition = Math.max(
      furthestSeconds,
      videoDuration > 0 ? videoDuration : furthestSeconds
    );
    if (existingDoc?.completedAt) out.completedAt = existingDoc.completedAt;
    out.completionPercentage = Math.max(
      Number(existingDoc?.completionPercentage) || 0,
      out.progressPercentage
    );
  } else if (shouldComplete) {
    out.completed = true;
    out.completedAt = new Date();
    out.progressPercentage = Math.max(out.progressPercentage, 100);
    out.completionPercentage = out.progressPercentage;
    if (videoDuration > 0) out.furthestPosition = Math.max(furthestSeconds, videoDuration);
  }

  return out;
}