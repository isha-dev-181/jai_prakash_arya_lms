import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authorizedFetch from '../../utils/apiClient';
import {
  mergeLessonStatus,
  mergeStatusMap,
  normalizeLessonId,
} from '../../utils/lessonStatusMerge';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'https://api.divyamfin.com';

const runWithConcurrency = async (items, worker, concurrency = 5) => {
  const results = [];
  let i = 0;
  const runners = new Array(concurrency).fill(0).map(async () => {
    while (i < items.length) {
      const idx = i++;
      try {
        const res = await worker(items[idx], idx);
        results[idx] = { status: 'fulfilled', value: res };
      } catch (err) {
        results[idx] = { status: 'rejected', reason: err };
      }
    }
  });
  await Promise.all(runners);
  return results;
};

/** Unlock/drip only — progress comes from progress-summary + live player hook */
export const fetchLessonsStatus = createAsyncThunk(
  'drip/fetchLessonsStatus',
  async ({ userId, lessons }, thunkAPI) => {
    if (!Array.isArray(lessons) || lessons.length === 0) return {};
    const state = thunkAPI.getState();
    const token = state?.auth?.token || null;

    const worker = async (lesson) => {
      const targetId = normalizeLessonId(lesson._id || lesson.id || lesson);
      const targetType = 'lesson';

      const postHeaders = { 'Content-Type': 'application/json' };
      if (token) postHeaders['Authorization'] = `Bearer ${token}`;
      let checkResp = {};
      try {
        checkResp = await fetch(`${BASE_URL}/drip/check-unlock-conditions`, {
          method: 'POST',
          headers: postHeaders,
          body: JSON.stringify({ userId, targetId, targetType }),
        }).then((r) => r.json());
      } catch (e) {
        checkResp = {};
      }

      const unlocked =
        checkResp?.canUnlock === true ||
        checkResp?.unlocked === true ||
        checkResp?.allowed === true ||
        false;

      return {
        lessonId: targetId,
        unlocked,
      };
    };

    const results = await runWithConcurrency(lessons, worker, 6);

    const map = {};
    results.forEach((r) => {
      if (r && r.status === 'fulfilled' && r.value) {
        map[r.value.lessonId] = { unlocked: r.value.unlocked };
      }
    });

    return map;
  }
);

export const fetchCourseProgressSummary = createAsyncThunk(
  'drip/fetchCourseProgressSummary',
  async (courseId, { rejectWithValue }) => {
    try {
      const res = await authorizedFetch(`/courses/${courseId}/progress-summary`);
      const json = await res.json();
      if (!res.ok) {
        return rejectWithValue(json?.message || 'Failed to load course progress');
      }
      return json.data;
    } catch (e) {
      return rejectWithValue(e.message || 'Network error');
    }
  }
);

const dripSlice = createSlice({
  name: 'drip',
  initialState: {
    statuses: {},
    courseSummary: null,
    loading: false,
    error: null,
  },
  reducers: {
    setLessonStatus(state, action) {
      const lessonId = normalizeLessonId(action.payload.lessonId);
      const status = action.payload.status || {};
      if (!lessonId) return;
      state.statuses[lessonId] = mergeLessonStatus(state.statuses[lessonId] || {}, status);
    },
    applyCourseSummaryToStatuses(state, action) {
      const summary = action.payload;
      if (!summary) return;
      state.courseSummary = summary;
      const lessons = summary.lessons || {};
      const incoming = {};
      Object.entries(lessons).forEach(([lessonId, row]) => {
        const id = normalizeLessonId(lessonId);
        if (!id) return;
        incoming[id] = {
          progress: row.progressPercentage ?? 0,
          completed: Boolean(row.completed),
        };
      });
      state.statuses = mergeStatusMap(state.statuses, incoming);
    },
    clearDrip(state) {
      state.statuses = {};
      state.courseSummary = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLessonsStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLessonsStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.statuses = mergeStatusMap(state.statuses, action.payload);
      })
      .addCase(fetchLessonsStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || 'Failed to fetch drip statuses';
      })
      .addCase(fetchCourseProgressSummary.fulfilled, (state, action) => {
        const summary = action.payload;
        state.courseSummary = summary;
        const lessons = summary?.lessons || {};
        const incoming = {};
        Object.entries(lessons).forEach(([lessonId, row]) => {
          const id = normalizeLessonId(lessonId);
          if (!id) return;
          incoming[id] = {
            progress: row.progressPercentage ?? 0,
            completed: Boolean(row.completed),
          };
        });
        state.statuses = mergeStatusMap(state.statuses, incoming);
      });
  },
});

export const { setLessonStatus, applyCourseSummaryToStatuses, clearDrip } = dripSlice.actions;
export default dripSlice.reducer;