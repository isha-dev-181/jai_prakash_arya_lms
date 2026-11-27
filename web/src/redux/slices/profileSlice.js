import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE } from '../../utils/apiBase';

const BASE_URL = API_BASE;

async function parseApiResponse(res) {
  const text = await res.text();
  if (!text) {
    return { ok: res.ok, data: null, raw: '' };
  }
  try {
    return { ok: res.ok, data: JSON.parse(text), raw: text };
  } catch {
    const message =
      res.status === 401
        ? 'Session expired or invalid. Please log in again.'
        : text.slice(0, 200) || `Request failed (${res.status})`;
    return { ok: false, data: { message }, raw: text, parseError: true };
  }
}

function getAuthToken(getState) {
  return localStorage.getItem('divyam_token') || getState().auth?.token || null;
}

// ── Thunks ───────────────────────────────────────────────────────────────────
export const fetchUserProfile = createAsyncThunk(
  'profile/fetchUserProfile',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);

      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      const res = await fetch(`${BASE_URL}/user`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      });

      const { ok, data } = await parseApiResponse(res);
      if (!ok) {
        return rejectWithValue(data?.message || 'Failed to fetch profile');
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'profile/updateUserProfile',
  async (profileData, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);

      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      const isFormData = profileData instanceof FormData;

      const res = await fetch(`${BASE_URL}/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        },
        credentials: 'include',
        body: isFormData ? profileData : JSON.stringify(profileData),
      });

      const { ok, data } = await parseApiResponse(res);
      if (!ok) {
        return rejectWithValue(data?.message || 'Failed to update profile');
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const deleteDocument = createAsyncThunk(
  'profile/deleteDocument',
  async (documentId, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);

      const res = await fetch(`${BASE_URL}/documentation/${documentId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      });

      const { ok, data } = await parseApiResponse(res);
      if (!ok) return rejectWithValue(data?.message || 'Failed to delete document');
      return documentId;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const deleteEducation = createAsyncThunk(
  'profile/deleteEducation',
  async (educationId, { getState, rejectWithValue }) => {
    try {
      const token = getAuthToken(getState);

      const res = await fetch(`${BASE_URL}/education/${educationId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
      });

      const { ok, data } = await parseApiResponse(res);
      if (!ok) return rejectWithValue(data?.message || 'Failed to delete education');
      return educationId;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

// ── Slice ────────────────────────────────────────────────────────────────────
const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    user: null,
    loading: false,
    error: null,
    updateLoading: false,
    updateError: null,
  },
  reducers: {
    clearProfileError(state) {
      state.error = null;
      state.updateError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.user = payload.data?.user || payload.data || payload;
      })
      .addCase(fetchUserProfile.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      // Update Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, { payload }) => {
        state.updateLoading = false;
        state.user = payload.data?.user || payload.data || payload;
      })
      .addCase(updateUserProfile.rejected, (state, { payload }) => {
        state.updateLoading = false;
        state.updateError = payload;
      })
      // Delete Document
      .addCase(deleteDocument.pending, (state) => {
        state.updateLoading = true;
      })
      .addCase(deleteDocument.fulfilled, (state, { payload }) => {
        state.updateLoading = false;
        if (state.user?.documentation) {
          state.user.documentation = state.user.documentation.filter(
            (doc) => doc._id !== payload
          );
        }
      })
      .addCase(deleteDocument.rejected, (state, { payload }) => {
        state.updateLoading = false;
        state.updateError = payload;
      })
      // Delete Education
      .addCase(deleteEducation.pending, (state) => {
        state.updateLoading = true;
      })
      .addCase(deleteEducation.fulfilled, (state, { payload }) => {
        state.updateLoading = false;
        if (state.user?.education) {
          state.user.education = state.user.education.filter(
            (edu) => edu._id !== payload
          );
        }
      })
      .addCase(deleteEducation.rejected, (state, { payload }) => {
        state.updateLoading = false;
        state.updateError = payload;
      });
  },
});

export const { clearProfileError } = profileSlice.actions;
export default profileSlice.reducer;