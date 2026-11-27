import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authorizedFetch from '../../utils/apiClient';
import { API_BASE } from '../../utils/apiBase';

// ── Thunks ───────────────────────────────────────────────────────────────────
export const fetchMyEnrollments = createAsyncThunk(
  'enrollment/fetchMyEnrollments',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const token = auth.token || localStorage.getItem('divyam_token');

      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      const res = await authorizedFetch('/checkout/my-enrollments');
      const contentType = res.headers.get('content-type') || '';
      const responseText = await res.text();
      let data = null;

      if (responseText && contentType.includes('application/json')) {
        try {
          data = JSON.parse(responseText);
        } catch {
          return rejectWithValue('The server returned an invalid response');
        }
      }

      if (!res.ok) {
        return rejectWithValue(
          data?.message || data?.error || `Failed to fetch enrollments (${res.status})`
        );
      }

      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const buyNow = createAsyncThunk(
  'enrollment/buyNow',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/checkout/buy-now`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get('content-type') || '';
      const responseText = await res.text();
      let data = null;
      if (responseText && contentType.includes('application/json')) {
        try {
          data = JSON.parse(responseText);
        } catch {
          return rejectWithValue('The server returned an invalid response');
        }
      }
      if (!res.ok) return rejectWithValue(data?.message || 'Payment processing failed');

      const authData = data?.data || data;
      if (authData.accessToken || authData.token) {
        localStorage.setItem('divyam_token', authData.accessToken || authData.token);
      }
      if (authData.guestUser || authData.user) {
        localStorage.setItem('divyam_user', JSON.stringify(authData.guestUser || authData.user));
      }

      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

// ── Slice ────────────────────────────────────────────────────────────────────
const enrollmentSlice = createSlice({
  name: 'enrollment',
  initialState: {
    enrollments: [],
    loading: false,
    error: null,
  },
  reducers: {
    patchEnrollmentProgress(state, action) {
      const { courseId, progressPercentage, iscompleted } = action.payload || {};
      if (!courseId) return;
      const target = String(courseId);
      state.enrollments = (state.enrollments || []).map((item) => {
        const cid = item.courseId?._id ?? item.courseId;
        if (String(cid) !== target) return item;
        return {
          ...item,
          progressPercentage: progressPercentage ?? item.progressPercentage,
          iscompleted: iscompleted ?? item.iscompleted,
        };
      });
    },
    clearEnrollmentError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyEnrollments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyEnrollments.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.enrollments = payload?.data || payload || [];
      })
      .addCase(fetchMyEnrollments.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      .addCase(buyNow.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(buyNow.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(buyNow.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      });
  },
});

export const { clearEnrollmentError, patchEnrollmentProgress } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;
