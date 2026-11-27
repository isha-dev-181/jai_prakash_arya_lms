import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import authorizedFetch from '../utils/apiClient';
import { trackFurthestPosition, samplePlaybackTick } from '../utils/lessonWatchSegments';
import { normalizeLessonId } from '../utils/lessonStatusMerge';
import {
  applyCourseSummaryToStatuses,
  setLessonStatus,
} from '../redux/slices/dripSlice';
import {
  fetchMyEnrollments,
  patchEnrollmentProgress,
} from '../redux/slices/enrollmentSlice';
import {
  fetchDashboardData,
  patchActiveCourseProgress,
} from '../redux/slices/dashboardSlice';

const SAVE_INTERVAL_MS = 4_000;

export function useLessonWatchProgress({
  courseId,
  lessonId,
  videoType,
  engine,
  durationFallback = 0,
  enabled = true,
  onResumeAt,
}) {
  const dispatch = useDispatch();
  const normalizedLessonId = normalizeLessonId(lessonId);
  const furthestRef = useRef(0);
  const peakPercentRef = useRef(0);
  const durationCacheRef = useRef(0);
  const prevTimeRef = useRef(null);
  const pendingDeltaRef = useRef(0);
  const lastSaveRef = useRef(0);
  const initializedRef = useRef(null);
  const savingRef = useRef(false);
  const dashboardTimerRef = useRef(null);
  const pendingResumeRef = useRef(null);
  const completedRef = useRef(false);
  const engineRef = useRef(engine);
  const [savedProgressPercent, setSavedProgressPercent] = useState(0);

  useEffect(() => {
    engineRef.current = engine;
  }, [engine]);

  useEffect(() => {
    durationCacheRef.current = Math.max(
      durationCacheRef.current,
      Number(engine?.duration) || 0,
      Number(durationFallback) || 0
    );
  }, [engine?.duration, durationFallback]);

  const effectiveDuration = useCallback(() => durationCacheRef.current, []);

  const pushLocalProgress = useCallback(
    (percent, completed) => {
      const raw = Math.min(100, Math.max(0, percent));
      const pct = Math.max(peakPercentRef.current, raw);
      if (pct === peakPercentRef.current && !completed && !completedRef.current) {
        return;
      }
      peakPercentRef.current = Math.max(peakPercentRef.current, pct);
      const isDone = Boolean(completed || completedRef.current);
      if (isDone) {
        completedRef.current = true;
        peakPercentRef.current = Math.max(peakPercentRef.current, 100);
      }
      const displayPct = completedRef.current ? Math.max(peakPercentRef.current, 100) : peakPercentRef.current;
      setSavedProgressPercent(displayPct);
      if (!normalizedLessonId) return;
      dispatch(
        setLessonStatus({
          lessonId: normalizedLessonId,
          status: {
            progress: displayPct,
            completed: completedRef.current,
          },
        })
      );
    },
    [dispatch, normalizedLessonId]
  );

  const queueDashboardRefresh = useCallback(() => {
    if (dashboardTimerRef.current) clearTimeout(dashboardTimerRef.current);
    dashboardTimerRef.current = setTimeout(() => {
      dispatch(fetchMyEnrollments());
      dispatch(fetchDashboardData());
    }, 2500);
  }, [dispatch]);

  const applyServerLesson = useCallback(
    (lessonIdKey, data) => {
      const serverPct = data?.progressPercentage ?? 0;
      const completed = Boolean(data?.completed);
      const pct = Math.max(peakPercentRef.current, serverPct);
      peakPercentRef.current = pct;
      completedRef.current = completed || completedRef.current;
      if (data?.videoDuration > 0) {
        durationCacheRef.current = Math.max(durationCacheRef.current, data.videoDuration);
      }
      if (data?.furthestPosition != null) {
        furthestRef.current = Math.max(furthestRef.current, data.furthestPosition);
      } else if (completed) {
        furthestRef.current = Math.max(furthestRef.current, effectiveDuration());
      }
      pushLocalProgress(pct, completedRef.current);
    },
    [pushLocalProgress, effectiveDuration]
  );

  const persistProgress = useCallback(
    async ({ force = false } = {}) => {
      if (!enabled || !courseId || !normalizedLessonId || savingRef.current) return;
      const now = Date.now();
      if (!force && now - lastSaveRef.current < SAVE_INTERVAL_MS) return;

      const eng = engineRef.current;
      const currentTime = eng?.currentTime ?? 0;
      const duration = effectiveDuration();
      const watchedDelta = pendingDeltaRef.current;
      pendingDeltaRef.current = 0;
      lastSaveRef.current = now;
      savingRef.current = true;

      try {
        const body = JSON.stringify({
          furthestPosition: furthestRef.current,
          currentPosition: currentTime,
          lastPosition: currentTime,
          watchedDelta,
          videoDuration: duration,
          videoType: videoType || 'youtube',
        });

        const res = await authorizedFetch(
          `/courses/${courseId}/lessons/${normalizedLessonId}/progress`,
          { method: 'PATCH', body }
        );

        if (res.ok) {
          const json = await res.json();
          const lessonData = json.data;
          if (lessonData) applyServerLesson(normalizedLessonId, lessonData);
          if (json.courseSummary) {
            dispatch(applyCourseSummaryToStatuses(json.courseSummary));
            dispatch(
              patchEnrollmentProgress({
                courseId,
                progressPercentage: json.courseSummary.courseCompletionPercentage,
                iscompleted: json.courseSummary.isCourseCompleted,
              })
            );
            dispatch(
              patchActiveCourseProgress({
                courseId,
                progress: json.courseSummary.courseCompletionPercentage,
              })
            );
            queueDashboardRefresh();
          }
        }
      } catch (e) {
        console.warn('[progress] save failed', e);
      } finally {
        savingRef.current = false;
      }
    },
    [
      enabled,
      courseId,
      normalizedLessonId,
      videoType,
      effectiveDuration,
      applyServerLesson,
      dispatch,
      queueDashboardRefresh,
    ]
  );

  const loadAndInit = useCallback(async () => {
    if (!enabled || !courseId || !normalizedLessonId) return;

    const initKey = `${courseId}:${normalizedLessonId}`;
    if (initializedRef.current === initKey) return;

    furthestRef.current = 0;
    peakPercentRef.current = 0;
    prevTimeRef.current = null;
    pendingDeltaRef.current = 0;
    completedRef.current = false;
    setSavedProgressPercent(0);

    try {
      const getRes = await authorizedFetch(
        `/courses/${courseId}/lessons/${normalizedLessonId}/progress`
      );
      let needsInit = true;
      if (getRes.ok) {
        const json = await getRes.json();
        const data = json.data;
        if (data?.progressPercentage > 0 || data?.watchTime > 0 || data?.completed) {
          needsInit = false;
          if (data.videoDuration > 0) {
            durationCacheRef.current = Math.max(durationCacheRef.current, data.videoDuration);
          }
          applyServerLesson(normalizedLessonId, data);
          furthestRef.current = Math.max(
            data.furthestPosition || 0,
            data.lastPosition || 0,
            (data.progressPercentage / 100) * (data.videoDuration || durationCacheRef.current)
          );
          if (!data.completed && data.lastPosition > 0) {
            pendingResumeRef.current = data.lastPosition;
          }
        }
      }

      if (needsInit) {
        await authorizedFetch(`/${courseId}/${normalizedLessonId}/initialize`, {
          method: 'POST',
          body: JSON.stringify({
            sessionId: `web_${Date.now()}`,
            metadata: {
              videoType: videoType || 'youtube',
              videoDuration: effectiveDuration(),
            },
          }),
        });
      }
    } catch (e) {
      console.warn('[progress] init failed', e);
    }

    initializedRef.current = initKey;
  }, [enabled, courseId, normalizedLessonId, videoType, applyServerLesson, effectiveDuration]);

  useEffect(() => {
    if (!engine?.ready || pendingResumeRef.current == null || !onResumeAt) return;
    onResumeAt(pendingResumeRef.current);
    pendingResumeRef.current = null;
  }, [engine?.ready, onResumeAt]);

  useEffect(() => {
    if (!import.meta.env.DEV || !enabled) return;
    import('../services/socketService')
      .then((mod) => {
        const connected = mod.default?.connected;
        console.debug(
          '[progress] Video progress uses REST PATCH (not socket.io). Chat socket connected:',
          connected
        );
      })
      .catch(() => {});
  }, [enabled, courseId, normalizedLessonId]);

  useEffect(() => {
    initializedRef.current = null;
    durationCacheRef.current = Math.max(0, Number(durationFallback) || 0);
    loadAndInit();
    return () => {
      persistProgress({ force: true });
    };
  }, [courseId, normalizedLessonId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!enabled || !engine?.ready) return undefined;

    const tick = () => {
      const eng = engineRef.current;
      if (!eng) return;
      const currentTime = eng.currentTime ?? 0;
      const duration = effectiveDuration();
      const { furthest, percent, watchedDelta } = samplePlaybackTick({
        prevTime: prevTimeRef.current,
        currentTime,
        furthestMax: furthestRef.current,
        duration,
      });
      furthestRef.current = furthest;
      if (watchedDelta > 0) pendingDeltaRef.current += watchedDelta;
      prevTimeRef.current = currentTime;

      let displayPercent = percent;
      if (duration > 0 && furthest > 0 && displayPercent === 0) {
        displayPercent = (furthest / duration) * 100;
      }

      const endReached = duration > 0 && furthest >= duration * 0.99;
      pushLocalProgress(
        Math.max(displayPercent, endReached ? 100 : 0),
        completedRef.current || endReached
      );
      if (endReached) completedRef.current = true;

      persistProgress();
    };

    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [enabled, engine?.ready, durationFallback, persistProgress, pushLocalProgress, effectiveDuration]);

  useEffect(() => {
    if (!enabled) return undefined;
    const handleBeforeUnload = () => {
      persistProgress({ force: true });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [enabled, persistProgress]);

  useEffect(() => {
    if (!enabled || !engine) return;
    if (!engine.playing && prevTimeRef.current != null) {
      persistProgress({ force: true });
    }
  }, [engine?.playing, enabled, persistProgress, engine]);

  const flushProgress = useCallback(() => {
    const eng = engineRef.current;
    const duration = effectiveDuration();
    const currentTime = eng?.currentTime ?? 0;
    const { furthest, percent } = trackFurthestPosition(
      furthestRef.current,
      currentTime,
      duration
    );
    furthestRef.current = furthest;
    pushLocalProgress(percent, completedRef.current);
    return persistProgress({ force: true });
  }, [effectiveDuration, persistProgress, pushLocalProgress]);

  return { savedProgressPercent, flushProgress };
}