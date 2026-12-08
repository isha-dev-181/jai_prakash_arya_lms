import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE } from '../../utils/apiBase';
import { getBrowserDeviceId } from '../../utils/deviceId';

const BASE_URL = API_BASE;

const persistAuth = (response) => {
  const data = response?.data || response;
  if (data) {
    const token = data.accessToken || data.token || '';
    const user = data.user || null;
    if (token) localStorage.setItem('divyam_token', token);
    if (data.refreshToken) localStorage.setItem('divyam_refresh', data.refreshToken);
    if (user) localStorage.setItem('divyam_user', JSON.stringify(user));
  }
};

const loadFromStorage = () => {
  try {
    const storedToken = localStorage.getItem('divyam_token');
    const token = storedToken && storedToken.split('.').length === 3 ? storedToken : null;

    if (storedToken && !token) {
      localStorage.removeItem('divyam_token');
    }

    return {
      token,
      user: JSON.parse(localStorage.getItem('divyam_user') || 'null'),
    };
  } catch {
    return { token: null, user: null };
  }
};

// ── Thunks ───────────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, platform: "web", deviceId: getBrowserDeviceId() }),
      });
      const data = await res.json();
      if (!res.ok) return rejectWithValue(data?.message || 'Login failed');
      persistAuth(data);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const googleLoginUser = createAsyncThunk(
  'auth/googleLoginUser',
  async ({ googleAccessToken, accessToken, email, fullName, deviceId, platform }, { rejectWithValue }) => {
    try {
      const token = googleAccessToken || accessToken;
      const res = await fetch(`${BASE_URL}/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          googleAccessToken: token,
          accessToken: token,
          email,
          fullName,
          password: 'google_oauth_bypass',
          deviceId: deviceId || getBrowserDeviceId(),
          platform: platform || 'web'
        }),
      });
      const data = await res.json();
      if (!res.ok) return rejectWithValue(data?.message || 'Google login failed');
      persistAuth(data);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const sendOtp = createAsyncThunk(
  'auth/sendOtp',
  async ({ email }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/sendotp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) return rejectWithValue(data?.message || 'Send OTP failed')
      return data
    } catch (err) {
      return rejectWithValue(err.message || 'Network error')
    }
  }
)

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/verifyotp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      })
      const data = await res.json()
      if (!res.ok) return rejectWithValue(data?.message || 'Verify OTP failed')
      return data
    } catch (err) {
      return rejectWithValue(err.message || 'Network error')
    }
  }
)

export const requestPasswordReset = createAsyncThunk(
  'auth/requestPasswordReset',
  async ({ email }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) return rejectWithValue(data?.message || 'Unable to send reset link')
      return data
    } catch (err) {
      return rejectWithValue(err.message || 'Network error')
    }
  }
)

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ token, newPassword, confirmPassword }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${BASE_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      })
      const data = await res.json()
      if (!res.ok) return rejectWithValue(data?.message || 'Unable to reset password')
      return data
    } catch (err) {
      return rejectWithValue(err.message || 'Network error')
    }
  }
)

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async ({ oldPassword, newPassword, confirmPassword }, { getState, rejectWithValue }) => {
    try {
      const token = localStorage.getItem('divyam_token') || getState().auth?.token;

      if (!token) {
        return rejectWithValue('No authentication token found');
      }

      const res = await fetch(`${BASE_URL}/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) return rejectWithValue(data?.message || 'Failed to change password');
      const tokens = data?.data || data;
      const accessToken = tokens?.accessToken || tokens?.token;
      const refreshToken = tokens?.refreshToken;
      if (accessToken) {
        localStorage.setItem('divyam_token', accessToken);
      }
      if (refreshToken) {
        localStorage.setItem('divyam_refresh', refreshToken);
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password, fullName, role, is_verify }, { rejectWithValue }) => {
    try {
      // API expects signup payload (some endpoints use /signup)
      const payload = { name, email, password, platform: 'web', deviceId: getBrowserDeviceId() }
      if (fullName) payload.fullName = fullName
      if (role) payload.role = role
      // include OTP verified flag if provided
      if (typeof is_verify !== 'undefined') payload.is_verify = !!is_verify
      const res = await fetch(`${BASE_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json()
      if (!res.ok) return rejectWithValue(data?.message || 'Registration failed')
      persistAuth(data)
      return data
    } catch (err) {
      return rejectWithValue(err.message || 'Network error')
    }
  }
);

// ── Slice ────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    ...loadFromStorage(),
    loading: false,
    error: null,
    otpVerified: false,
    otpEmail: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.error = null;
      state.otpVerified = false;
      state.otpEmail = null;
      localStorage.removeItem('divyam_token');
      localStorage.removeItem('divyam_user');
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Shared pending/rejected handler for both thunks
    const pending = (state) => { state.loading = true; state.error = null; };
    const rejected = (state, { payload }) => { state.loading = false; state.error = payload; };
    const fulfilled = (state, { payload }) => {
      state.loading = false;
      const data = payload?.data || payload;
      state.token = data?.accessToken || data?.token || null;
      state.user = data?.user || null;
    };

    builder
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, fulfilled)
      .addCase(loginUser.rejected, rejected)
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, fulfilled)
      .addCase(registerUser.rejected, rejected)
      .addCase(googleLoginUser.pending, pending)
      .addCase(googleLoginUser.fulfilled, fulfilled)
      .addCase(googleLoginUser.rejected, rejected)
      .addCase(sendOtp.pending, pending)
      .addCase(sendOtp.fulfilled, (state, { meta }) => {
        state.loading = false
        state.error = null
        state.otpEmail = meta?.arg?.email || state.otpEmail
      })
      .addCase(sendOtp.rejected, rejected)
      .addCase(requestPasswordReset.pending, pending)
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.loading = false
        state.error = null
      })
      .addCase(requestPasswordReset.rejected, rejected)
      .addCase(resetPassword.pending, pending)
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false
        state.error = null
      })
      .addCase(resetPassword.rejected, rejected)
      .addCase(changePassword.pending, pending)
      .addCase(changePassword.fulfilled, (state, { payload }) => {
        state.loading = false
        state.error = null
        const tokens = payload?.data || payload
        const accessToken = tokens?.accessToken || tokens?.token
        const refreshToken = tokens?.refreshToken
        if (accessToken) state.token = accessToken
        if (refreshToken) localStorage.setItem('divyam_refresh', refreshToken)
      })
      .addCase(changePassword.rejected, rejected)
      .addCase(verifyOtp.pending, pending)
      .addCase(verifyOtp.fulfilled, (state, { meta }) => {
        state.loading = false
        state.error = null
        state.otpVerified = true
        state.otpEmail = meta?.arg?.email || state.otpEmail
      })
      .addCase(verifyOtp.rejected, rejected)
      // Sync with profile updates and buyNow
      .addMatcher(
        (action) =>
          action.type.endsWith('/fetchUserProfile/fulfilled') ||
          action.type.endsWith('/updateUserProfile/fulfilled') ||
          action.type === 'enrollment/buyNow/fulfilled',
        (state, { payload }) => {
          const data = payload?.data || payload;
          const newUser = data?.user || data?.guestUser || data;
          const newToken = data?.accessToken || data?.token;

          if (newUser && typeof newUser === 'object') {
            // Guard: Never allow an admin role profile to overwrite an existing student session
            const isAdminUser = newUser.role === 'admin' || (Array.isArray(newUser.roles) && newUser.roles.includes('admin'));
            const isCurrentStudent = state.user && state.user.role !== 'admin' && !state.user.roles?.includes('admin');
            if (isAdminUser && isCurrentStudent) {
              console.warn('Prevented admin profile from overwriting active student user profile');
              return;
            }

            state.user = newUser;
            localStorage.setItem('divyam_user', JSON.stringify(newUser));
          }
          if (newToken) {
            state.token = newToken;
            localStorage.setItem('divyam_token', newToken);
          }
        }
      );
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
