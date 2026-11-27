import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authorizedFetch from '../../utils/apiClient';

const DASHBOARD_PATHS = ['/me/dashboard', '/dashboard/'];

async function tryFetchDashboard(path) {
  const response = await authorizedFetch(path);
  const contentType = response.headers.get('content-type') || '';
  const responseText = await response.text();
  let data = null;

  if (responseText && contentType.includes('application/json')) {
    try {
      data = JSON.parse(responseText);
    } catch {
      return { ok: false, status: response.status, retryable: false, error: 'The server returned an invalid response' };
    }
  }

  if (!response.ok) {
    const message =
      data?.message || data?.error || `Failed to fetch dashboard data (${response.status})`;
    // 404 = route not deployed; 403 = legacy /dashboard/ still admin-only on some servers
    const retryable = response.status === 404 || response.status === 403;
    return { ok: false, status: response.status, retryable, error: message };
  }

  return { ok: true, payload: data?.data ?? data };
}

export const fetchDashboardData = createAsyncThunk(
  'dashboard/fetchDashboardData',
  async (_, { rejectWithValue }) => {
    try {
      let lastError = 'Failed to load dashboard';

      for (const path of DASHBOARD_PATHS) {
        const result = await tryFetchDashboard(path);
        if (result.ok) return result.payload;
        lastError = result.error;
        if (result.retryable) continue;
        return rejectWithValue(result.error);
      }

      return rejectWithValue(lastError);
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    data: null,
    loading: true,
    error: null,
  },
  reducers: {
    clearDashboardError(state) {
      state.error = null;
    },
    patchActiveCourseProgress(state, action) {
      const { courseId, progress } = action.payload || {};
      if (!state.data?.activeCourses || !courseId) return;
      const target = String(courseId);
      state.data.activeCourses = state.data.activeCourses.map((c) => {
        const cid = c.courseId?._id ?? c.courseId;
        if (String(cid) !== target) return c;
        return { ...c, progress: progress ?? c.progress };
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.error = null;
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearDashboardError, patchActiveCourseProgress } = dashboardSlice.actions;
export default dashboardSlice.reducer;