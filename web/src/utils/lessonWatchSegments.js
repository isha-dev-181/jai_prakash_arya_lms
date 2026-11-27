/** Keep in sync with backend lessonProgressRules.MAX_WATCH_SAMPLE_GAP_SEC */
export const MAX_WATCH_SAMPLE_GAP_SEC = 2.5;

export function mergeSegments(existing = [], incoming = []) {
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

export function trackFurthestPosition(furthestMax, currentTime, duration = 0) {
  const t = Math.max(0, Number(currentTime) || 0);
  const furthest = Math.max(Number(furthestMax) || 0, t);
  const d = Number(duration) || 0;
  const percent = d > 0 ? Math.min(100, (furthest / d) * 100) : 0;
  return { furthest, percent };
}

export function samplePlaybackTick({ prevTime, currentTime, furthestMax, duration }) {
  const { furthest, percent } = trackFurthestPosition(furthestMax, currentTime, duration);

  let watchedDelta = 0;
  if (prevTime != null && currentTime != null) {
    const delta = currentTime - prevTime;
    if (delta > 0 && delta <= MAX_WATCH_SAMPLE_GAP_SEC) {
      watchedDelta = delta;
    }
  }

  return { furthest, percent, watchedDelta };
}